from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import ErrorCode, NotFoundError
from app.modules.chat.models import Chat as ChatModel
from app.modules.chat.models import Message as MessageModel
from app.modules.chat.models import Role
from app.modules.chat.schemas import ChatRead, MessageRead


class ChatRepository:
    async def create_chat(self, session: AsyncSession, title: str) -> ChatRead:
        db_chat = ChatModel(title=title)
        session.add(db_chat)
        await session.flush()
        return ChatRead.model_validate(db_chat)

    async def ensure_exists(self, session: AsyncSession, chat_id: UUID) -> None:
        if await session.get(ChatModel, chat_id) is None:
            raise NotFoundError(ErrorCode.CHAT_NOT_FOUND, "Chat not found")


class MessageRepository:
    async def save_message(
        self, session: AsyncSession, chat_id: UUID, role: Role, content: str
    ) -> MessageRead:
        db_message = MessageModel(chat_id=chat_id, role=role, content=content)
        session.add(db_message)
        await session.flush()
        await session.refresh(db_message)
        return MessageRead.model_validate(db_message)

    async def get_messages_by_chat_id(
        self, session: AsyncSession, chat_id: UUID
    ) -> list[MessageRead]:
        query = (
            select(MessageModel)
            .where(MessageModel.chat_id == chat_id)
            .order_by(MessageModel.created_at)
        )
        result = await session.execute(query)
        messages = result.scalars().all()
        return [MessageRead.model_validate(message) for message in messages]
