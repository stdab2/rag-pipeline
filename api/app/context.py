from langchain_openai import OpenAIEmbeddings
from langchain_postgres import PGVector
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.core.config import Settings, get_settings
from app.repositories.chat_repository import ChatRepository
from app.repositories.file_repository import FileRepository
from app.repositories.message_repository import MessageRepository
from app.services.ai_service import AIService
from app.services.chat_service import ChatService
from app.services.file_service import FileService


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
        self.file_service = FileService(
            self.vector_store, self.text_splitter, self.file_repository
        )
        self.ai_service = AIService(
            openai_api_key=self.settings.OPENAI_API_KEY,
            model=self.settings.CHAT_MODEL,
        )
        self.chat_service = ChatService(
            self.chat_repository,
            self.message_repository,
            self.file_service,
            self.ai_service,
        )


def create_context() -> Context:
    return Context(get_settings())
