from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.message import Message as MessageModel
from app.models.message import Role
from app.schemas.message import MessageRead


class MessageRepository:
    async def save_message(
        self, session: AsyncSession, chat_id: UUID, role: Role, content: str
    ) -> MessageRead:
        db_message = MessageModel(chat_id=chat_id, role=role, content=content)
        session.add(db_message)
        await session.commit()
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
