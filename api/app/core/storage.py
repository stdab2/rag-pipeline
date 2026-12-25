import asyncio
import logging
import os
import tempfile
from abc import ABC, abstractmethod
from collections.abc import AsyncGenerator
from contextlib import AbstractAsyncContextManager, asynccontextmanager, suppress
from pathlib import Path

import aiofiles
import aiofiles.os
import boto3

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


class S3FileStorage(FileStorage):
    def __init__(self, bucket: str):
        self.bucket = bucket
        self.client = boto3.client("s3")

    async def save(self, key: str, content: bytes) -> str:
        await asyncio.to_thread(
            self.client.put_object, Bucket=self.bucket, Key=key, Body=content
        )
        return key

    async def delete(self, location: str) -> None:
        await asyncio.to_thread(
            self.client.delete_object, Bucket=self.bucket, Key=location
        )

    @asynccontextmanager
    async def local_copy(self, location: str) -> AsyncGenerator[str]:
        fd, path = tempfile.mkstemp(suffix=Path(location).suffix)
        os.close(fd)
        try:
            await asyncio.to_thread(
                self.client.download_file, self.bucket, location, path
            )
            yield path
        finally:
            with suppress(FileNotFoundError):
                os.remove(path)
