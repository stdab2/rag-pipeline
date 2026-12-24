import logging
from pathlib import Path
from uuid import UUID, uuid4

import aiofiles
import aiofiles.os
from fastapi import UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import BadRequestError, ErrorCode, PayloadTooLargeError
from app.modules.files.repository import FileRepository
from app.modules.files.schemas import (
    FILE_NAME_MAX_LENGTH,
    FileCreate,
    FileRead,
    FilesDelete,
)
from app.rag.ingestion.loaders import FileToDocumentsConversionFactory
from app.rag.ingestion.pipeline import IngestionPipeline
from app.rag.retrieval import Retriever

logger = logging.getLogger(__name__)

UPLOAD_DIR = Path("uploads")
MAX_EXTENSION_LENGTH = 10
MAX_FILE_SIZE_MB = 4
MAX_FILE_SIZE = MAX_FILE_SIZE_MB * 1024 * 1024


class FileService:
    def __init__(
        self,
        file_repository: FileRepository,
        ingestion_pipeline: IngestionPipeline,
        retriever: Retriever,
    ):
        self.file_repository = file_repository
        self.ingestion_pipeline = ingestion_pipeline
        self.retriever = retriever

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
        if uploaded_file.size > MAX_FILE_SIZE:
            raise PayloadTooLargeError(
                ErrorCode.FILE_TOO_LARGE,
                f"File is larger than {MAX_FILE_SIZE_MB} MB",
            )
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
            file = await self.file_repository.save_file(
                session, file_info, str(file_path)
            )
            await session.commit()
        except Exception:
            await session.rollback()
            await self._remove_from_disk(file_path)
            raise
        return file

    async def index_file(self, session: AsyncSession, file: FileRead) -> None:
        try:
            await self._ingest(file)
        except Exception:
            logger.warning("Indexing failed for file %s, rolling back upload", file.id)
            await self.delete_files(session, FilesDelete(file_ids=[file.id]))
            raise

    async def _ingest(self, file: FileRead) -> None:
        await self.ingestion_pipeline.ingest(
            file.file_path,
            file.content_type,
            metadata={
                "file_name": file.name,
                "file_id": str(file.id),
                "content_type": file.content_type,
                "size": file.size,
            },
        )

    async def get_files(self, session: AsyncSession) -> list[FileRead]:
        return await self.file_repository.get_all_files(session)

    async def delete_files(self, session: AsyncSession, files_delete: FilesDelete):
        files = await self.file_repository.get_files(session, files_delete)
        try:
            await self.retriever.delete_by_file_ids(session, files_delete.file_ids)
            await self.file_repository.delete_files(session, files_delete)
            await session.commit()
        except Exception:
            await session.rollback()
            raise

        for file in files:
            await self._remove_from_disk(Path(file.file_path))

    async def reindex_file(self, session: AsyncSession, file_id: UUID):
        file = await self.file_repository.get_file(session, file_id)
        await self.retriever.delete_by_file_ids(session, [file_id])
        await session.commit()
        await self._ingest(file)

    @staticmethod
    async def _remove_from_disk(file_path: Path) -> None:
        try:
            await aiofiles.os.remove(file_path)
        except FileNotFoundError:
            logger.warning("File %s was already missing from disk", file_path)
