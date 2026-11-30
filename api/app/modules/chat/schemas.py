from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.modules.chat.models import Role


class ChatRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str


class MessageCreate(BaseModel):
    chat_id: UUID
    content: str = Field(..., min_length=1)
    file_ids: list[UUID] = Field(default_factory=list)


class MessageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    chat_id: UUID
    role: Role
    content: str
    created_at: datetime
