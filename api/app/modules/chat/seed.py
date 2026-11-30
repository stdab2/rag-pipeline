import logging
from uuid import UUID

from app.core.db import AsyncSessionLocal
from app.modules.chat.models import Chat as ChatModel

logger = logging.getLogger(__name__)

DEFAULT_CHAT_ID = UUID("476b719c-ce11-4f98-b7fd-8ff91a9d5a42")
DEFAULT_CHAT_TITLE = "default_chat"


async def seed_data():
    async with AsyncSessionLocal() as session:
        if await session.get(ChatModel, DEFAULT_CHAT_ID) is not None:
            logger.info("Default chat already exists")
            return

        session.add(ChatModel(id=DEFAULT_CHAT_ID, title=DEFAULT_CHAT_TITLE))
        await session.commit()
        logger.info("Default chat created")
