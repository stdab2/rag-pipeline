import logging
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.db import engine
from app.core.dependencies import get_vector_store
from app.core.errors import register_error_handlers
from app.modules.chat import router as chat_router
from app.modules.chat.seed import seed_data
from app.modules.files import router as files_router

settings = get_settings()

_app_logger = logging.getLogger("app")
if not _app_logger.handlers:
    _handler = logging.StreamHandler()
    _handler.setFormatter(
        logging.Formatter("%(levelname)s:     %(name)s - %(message)s")
    )
    _app_logger.addHandler(_handler)
_app_logger.setLevel(logging.DEBUG if settings.DEBUG else logging.INFO)

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # PGVector creates its tables lazily on first use; force it at startup so
    # deleting files/embeddings works on a fresh database.
    await get_vector_store().acreate_collection()

    logger.info("Seeding data")
    await seed_data()

    yield
    logger.info("Shutting down")
    await engine.dispose()


app = FastAPI(lifespan=lifespan)

register_error_handlers(app)

if settings.CLIENT_URL:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.CLIENT_URL],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

api_router = APIRouter(prefix="/api")
api_router.include_router(files_router.router)
api_router.include_router(chat_router.router)


@api_router.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(api_router)


@app.get("/")
async def root():
    return {"message": "hello"}
