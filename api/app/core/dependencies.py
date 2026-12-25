from functools import lru_cache
from pathlib import Path
from typing import Annotated

from fastapi import Depends
from langchain_openai import OpenAIEmbeddings
from langchain_postgres import PGVector
from langchain_text_splitters import RecursiveCharacterTextSplitter
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.db import engine, get_session
from app.core.storage import FileStorage, LocalFileStorage, S3FileStorage
from app.modules.chat.repository import ChatRepository, MessageRepository
from app.modules.chat.service import ChatService
from app.modules.files.repository import FileRepository
from app.modules.files.service import FileService
from app.rag.generation import AIService
from app.rag.ingestion.pipeline import IngestionPipeline
from app.rag.retrieval import Retriever


@lru_cache
def get_vector_store() -> PGVector:
    settings = get_settings()
    embeddings = OpenAIEmbeddings(
        model=settings.EMBEDDING_MODEL,
        openai_api_key=settings.OPENAI_API_KEY,
    )
    return PGVector(
        connection=engine,
        collection_name=settings.VECTOR_STORE_COLLECTION_NAME,
        embeddings=embeddings,
        async_mode=True,
        use_jsonb=True,
        create_extension=False,
    )


@lru_cache
def get_retriever() -> Retriever:
    return Retriever(get_vector_store())


@lru_cache
def get_ingestion_pipeline() -> IngestionPipeline:
    settings = get_settings()
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.CHUNK_SIZE,
        chunk_overlap=settings.CHUNK_OVERLAP,
        add_start_index=True,
    )
    return IngestionPipeline(get_vector_store(), text_splitter)


@lru_cache
def get_ai_service() -> AIService:
    settings = get_settings()
    return AIService(openai_api_key=settings.OPENAI_API_KEY, model=settings.CHAT_MODEL)


@lru_cache
def get_file_storage() -> FileStorage:
    settings = get_settings()
    if settings.S3_BUCKET:
        return S3FileStorage(settings.S3_BUCKET)
    return LocalFileStorage(Path("uploads"))


@lru_cache
def get_file_service() -> FileService:
    return FileService(
        FileRepository(), get_ingestion_pipeline(), get_retriever(), get_file_storage()
    )


@lru_cache
def get_chat_service() -> ChatService:
    return ChatService(
        ChatRepository(), MessageRepository(), get_retriever(), get_ai_service()
    )


SessionDependency = Annotated[AsyncSession, Depends(get_session)]
FileServiceDependency = Annotated[FileService, Depends(get_file_service)]
ChatServiceDependency = Annotated[ChatService, Depends(get_chat_service)]

__all__ = [
    "SessionDependency",
    "FileServiceDependency",
    "ChatServiceDependency",
]
