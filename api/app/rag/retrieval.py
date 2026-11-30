from collections.abc import Sequence
from uuid import UUID

from langchain_core.documents import Document
from langchain_postgres import PGVector
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession


class Retriever:
    def __init__(self, vector_store: PGVector):
        self.vector_store = vector_store

    async def similarity_search(
        self, query: str, file_ids: Sequence[UUID], top_k: int = 10
    ) -> list[Document]:
        documents_filter = None
        if file_ids:
            documents_filter = {
                "file_id": {"$in": [str(file_id) for file_id in file_ids]}
            }
        return await self.vector_store.asimilarity_search(
            query, k=top_k, filter=documents_filter
        )

    async def delete_by_file_ids(
        self, session: AsyncSession, file_ids: Sequence[UUID]
    ) -> None:
        await session.execute(
            text("""
                DELETE FROM langchain_pg_embedding
                WHERE cmetadata->>'file_id' = ANY(:file_ids)
            """),
            {"file_ids": [str(file_id) for file_id in file_ids]},
        )
