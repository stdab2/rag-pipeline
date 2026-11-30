from langchain_openai import OpenAIEmbeddings
from langchain_postgres import PGVector
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.core.config import Settings, get_settings
from app.modules.chat.repository import ChatRepository, MessageRepository
from app.modules.chat.service import ChatService
from app.modules.files.repository import FileRepository
from app.modules.files.service import FileService
from app.rag.generation import AIService
from app.rag.ingestion.pipeline import IngestionPipeline
from app.rag.retrieval import Retriever


class Context:
    def __init__(self, settings: Settings):
        self.settings = settings
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=self.settings.CHUNK_SIZE,
            chunk_overlap=self.settings.CHUNK_OVERLAP,
            add_start_index=True,
        )
        self.embeddings = OpenAIEmbeddings(
            model=self.settings.EMBEDDING_MODEL,
            openai_api_key=self.settings.OPENAI_API_KEY,
        )
        self.vector_store = PGVector(
            connection=self.settings.POSTGRES_DB_URL,
            collection_name=self.settings.VECTOR_STORE_COLLECTION_NAME,
            embeddings=self.embeddings,
            async_mode=True,
            use_jsonb=True,  # For metadata storage
            create_extension=False,
        )
        self.chat_repository = ChatRepository()
        self.file_repository = FileRepository()
        self.message_repository = MessageRepository()
        self.retriever = Retriever(self.vector_store)
        self.ingestion_pipeline = IngestionPipeline(
            self.vector_store, self.text_splitter
        )
        self.file_service = FileService(
            self.file_repository, self.ingestion_pipeline, self.retriever
        )
        self.ai_service = AIService(
            openai_api_key=self.settings.OPENAI_API_KEY,
            model=self.settings.CHAT_MODEL,
        )
        self.chat_service = ChatService(
            self.chat_repository,
            self.message_repository,
            self.retriever,
            self.ai_service,
        )


def create_context() -> Context:
    return Context(get_settings())
