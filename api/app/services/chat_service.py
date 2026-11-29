from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.message import Role
from app.repositories.chat_repository import ChatRepository
from app.repositories.message_repository import MessageRepository
from app.schemas.message import MessageCreate, MessageRead
from app.services.ai_service import AIService
from app.services.file_service import FileService


class ChatService:
    def __init__(
        self,
        chat_repository: ChatRepository,
        message_repository: MessageRepository,
        file_service: FileService,
        ai_service: AIService,
    ):
        self.chat_repository = chat_repository
        self.message_repository = message_repository
        self.file_service = file_service
        self.ai_service = ai_service

    async def get_ai_response(
        self, session: AsyncSession, message_data: MessageCreate
    ) -> dict:
        await self.chat_repository.ensure_exists(session, message_data.chat_id)

        search_query = await self.ai_service.rewrite_query(message_data.content)
        documents = await self.file_service.similarity_search(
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
        return {"user_message": user_message, "ai_response": ai_response}

    async def get_messages_by_chat_id(
        self, session: AsyncSession, chat_id: UUID
    ) -> list[MessageRead]:
        await self.chat_repository.ensure_exists(session, chat_id)
        return await self.message_repository.get_messages_by_chat_id(session, chat_id)
