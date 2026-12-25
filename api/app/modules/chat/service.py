from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.chat.models import Role
from app.modules.chat.repository import ChatRepository, MessageRepository
from app.modules.chat.schemas import ChatRead, MessageCreate, MessageRead
from app.rag.generation import AIService
from app.rag.retrieval import Retriever

DEFAULT_CHAT_TITLE = "NEW CHAT"


class ChatService:
    def __init__(
        self,
        chat_repository: ChatRepository,
        message_repository: MessageRepository,
        retriever: Retriever,
        ai_service: AIService,
    ):
        self.chat_repository = chat_repository
        self.message_repository = message_repository
        self.retriever = retriever
        self.ai_service = ai_service

    async def create_chat(self, session: AsyncSession) -> ChatRead:
        chat = await self.chat_repository.create_chat(session, DEFAULT_CHAT_TITLE)
        await session.commit()
        return chat

    async def get_ai_response(
        self, session: AsyncSession, message_data: MessageCreate
    ) -> dict:
        await self.chat_repository.ensure_exists(session, message_data.chat_id)

        search_query = await self.ai_service.rewrite_query(message_data.content)
        documents = await self.retriever.similarity_search(
            search_query, message_data.file_ids
        )
        answer = await self.ai_service.generate_response(
            message_data.content, documents
        )

        user_message = await self.message_repository.save_message(
            session, message_data.chat_id, Role.USER, message_data.content
        )
        ai_response = await self.message_repository.save_message(
            session, message_data.chat_id, Role.ASSISTANT, answer
        )
        await session.commit()
        return {"user_message": user_message, "ai_response": ai_response}

    async def get_messages_by_chat_id(
        self, session: AsyncSession, chat_id: UUID
    ) -> list[MessageRead]:
        await self.chat_repository.ensure_exists(session, chat_id)
        return await self.message_repository.get_messages_by_chat_id(session, chat_id)
