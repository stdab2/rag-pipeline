from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

FILE_NAME_MAX_LENGTH = 255


class FileCreate(BaseModel):
    name: str = Field(..., max_length=FILE_NAME_MAX_LENGTH)
    content_type: str = Field(..., max_length=50)
    size: int = Field(..., gt=0)


class FileRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    file_path: str
    content_type: str
    size: int
    created_at: datetime


class FilesDelete(BaseModel):
    file_ids: list[UUID]
