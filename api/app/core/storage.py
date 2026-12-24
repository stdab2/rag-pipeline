import logging
from abc import ABC, abstractmethod
from collections.abc import AsyncGenerator
from contextlib import AbstractAsyncContextManager, asynccontextmanager
from pathlib import Path

import aiofiles
import aiofiles.os

logger = logging.getLogger(__name__)


class FileStorage(ABC):
    @abstractmethod
    async def save(self, key: str, content: bytes) -> str: ...

    @abstractmethod
    async def delete(self, location: str) -> None: ...

    @abstractmethod
    def local_copy(self, location: str) -> AbstractAsyncContextManager[str]: ...


class LocalFileStorage(FileStorage):
    def __init__(self, root: Path):
        self.root = root

    async def save(self, key: str, content: bytes) -> str:
        await aiofiles.os.makedirs(self.root, exist_ok=True)
        path = self.root / key
        async with aiofiles.open(path, "wb") as buffer:
            await buffer.write(content)
        return str(path)

    async def delete(self, location: str) -> None:
        try:
            await aiofiles.os.remove(location)
        except FileNotFoundError:
            logger.warning("File %s was already missing from disk", location)

    @asynccontextmanager
    async def local_copy(self, location: str) -> AsyncGenerator[str]:
        yield location
