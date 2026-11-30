import logging
from pathlib import Path
from uuid import UUID, uuid4

import aiofiles
import aiofiles.os
from fastapi import UploadFile
from langchain_core.documents import Document
from langchain_postgres import PGVector
from langchain_text_splitters import RecursiveCharacterTextSplitter
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import BadRequestError, ErrorCode
from app.modules.files.repository import FileRepository
from app.modules.files.schemas import (
    FILE_NAME_MAX_LENGTH,
    FileCreate,
    FileRead,
    FilesDelete,
)
from app.services.to_documents_conversion import FileToDocumentsConversionFactory

logger = logging.getLogger(__name__)

UPLOAD_DIR = Path("uploads")
MAX_EXTENSION_LENGTH = 10


class FileService:
    def __init__(
        self,
        vector_store: PGVector,
        text_splitter: RecursiveCharacterTextSplitter,
        file_repository: FileRepository,
    ):
        self.vector_store = vector_store
        self.text_splitter = text_splitter
        self.file_repository = file_repository

    def validate_upload(self, uploaded_file: UploadFile) -> str:
        name = Path(uploaded_file.filename or "").name.strip()
        if name in ("", ".", ".."):
            raise BadRequestError(ErrorCode.INVALID_FILE_NAME, "File name is missing")
        if len(name) > FILE_NAME_MAX_LENGTH:
            raise BadRequestError(
                ErrorCode.INVALID_FILE_NAME,
                f"File name is longer than {FILE_NAME_MAX_LENGTH} characters",
            )
        if not uploaded_file.size:
            raise BadRequestError(ErrorCode.VALIDATION_ERROR, "File is empty")
        FileToDocumentsConversionFactory.get_converter(uploaded_file.content_type)
        return name

    async def save_file(
        self, session: AsyncSession, uploaded_file: UploadFile
    ) -> FileRead:
        name = self.validate_upload(uploaded_file)
        extension = Path(name).suffix.lower()
        if len(extension) > MAX_EXTENSION_LENGTH:
            extension = ""
        UPLOAD_DIR.mkdir(exist_ok=True)
        file_path = UPLOAD_DIR / f"{uuid4().hex}{extension}"

        content = await uploaded_file.read()
        async with aiofiles.open(file_path, "wb") as buffer:
            await buffer.write(content)

        file_info = FileCreate(
            name=name,
            content_type=uploaded_file.content_type,
            size=len(content),
        )
        try:
            return await self.file_repository.save_file(
                session, file_info, str(file_path)
            )
        except Exception:
            await self._remove_from_disk(file_path)
            raise

    async def index_file(self, session: AsyncSession, file: FileRead) -> None:
        try:
            await self._generate_and_save_documents(file)
        except Exception:
            logger.warning("Indexing failed for file %s, rolling back upload", file.id)
            await self.delete_files(session, FilesDelete(file_ids=[file.id]))
            raise

    async def _generate_and_save_documents(self, file: FileRead) -> None:
        documents = FileToDocumentsConversionFactory.get_converter(
            file.content_type
        ).convert(file.file_path)
        all_splits = self.text_splitter.split_documents(documents)
        self._add_metadata(all_splits, file)
        await self.vector_store.aadd_documents(all_splits)

    def _add_metadata(self, documents: list[Document], file: FileRead) -> None:
        for doc in documents:
            doc.metadata["file_name"] = file.name
            doc.metadata["file_id"] = str(file.id)
            doc.metadata["content_type"] = file.content_type
            doc.metadata["size"] = file.size

    async def get_files(self, session: AsyncSession) -> list[FileRead]:
        return await self.file_repository.get_all_files(session)

    async def similarity_search(
        self, query: str, file_ids: list[UUID], top_k: int = 10
    ) -> list[Document]:
        documents_filter = None
        if file_ids:
            documents_filter = {
                "file_id": {"$in": [str(file_id) for file_id in file_ids]}
            }
        return await self.vector_store.asimilarity_search(
            query, k=top_k, filter=documents_filter
        )

    async def delete_files(self, session: AsyncSession, files_delete: FilesDelete):
        files = await self.file_repository.get_files(session, files_delete)
        await self.file_repository.delete_files(session, files_delete)

        for file in files:
            await self._remove_from_disk(Path(file.file_path))

    async def reindex_file(self, session: AsyncSession, file_id: UUID):
        file = await self.file_repository.get_file(session, file_id)
        await self.file_repository.delete_documents_by_file_id(session, file_id)
        await self._generate_and_save_documents(file)

    @staticmethod
    async def _remove_from_disk(file_path: Path) -> None:
        try:
            await aiofiles.os.remove(file_path)
        except FileNotFoundError:
            logger.warning("File %s was already missing from disk", file_path)
