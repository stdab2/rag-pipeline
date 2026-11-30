from typing import Any

from langchain_postgres import PGVector
from langchain_text_splitters import TextSplitter

from app.rag.ingestion.loaders import FileToDocumentsConversionFactory


class IngestionPipeline:
    def __init__(self, vector_store: PGVector, text_splitter: TextSplitter):
        self.vector_store = vector_store
        self.text_splitter = text_splitter

    async def ingest(
        self, file_path: str, content_type: str, metadata: dict[str, Any]
    ) -> None:
        documents = FileToDocumentsConversionFactory.get_converter(
            content_type
        ).convert(file_path)
        chunks = self.text_splitter.split_documents(documents)
        for chunk in chunks:
            chunk.metadata.update(metadata)
        await self.vector_store.aadd_documents(chunks)
