# RAG Pipeline

A small retrieval-augmented generation app: upload documents, they get chunked and embedded into a vector store, and you can ask questions that get answered using only what's in those documents (with the source file cited).

See [LIMITATIONS.md](./LIMITATIONS.md) for what's still rough or missing.

## How it works

1. **Upload** — a PDF is saved to disk, split into chunks with `RecursiveCharacterTextSplitter`, embedded with OpenAI's embedding model, and stored in Postgres via `pgvector`. Each chunk is tagged with metadata (file name, file id, content type) so retrieval can be scoped to specific files.
2. **Chat** — your question is rewritten into a cleaner search query, used to run a similarity search against the selected files, and the retrieved chunks are passed to `gpt-4o` as context. The system prompt forces the model to answer only from that context and to say so when it can't.
3. Both the user message and the AI's reply are persisted, so a chat has history.

## Stack

**Backend** — FastAPI, SQLAlchemy (async) + Alembic, PostgreSQL with the `pgvector` extension, LangChain for chunking/embeddings/vector store, OpenAI for embeddings and chat completions. Dependencies managed with `uv`.

**Frontend** — React + TypeScript, Vite, Tailwind, React Router.

**Infra** — Docker Compose wires up the database, API, and web app together for local development.

## Running it

You'll need an OpenAI API key.

```bash
git clone https://github.com/stdab2/rag-pipeline.git
cd rag-pipeline
```

Copy the example env files, then put your OpenAI key in `api/.env`:

```bash
cp api/.env.example api/.env
cp web/.env.example web/.env
```

See [Configuration](#configuration) for what each variable does.

Then:

```bash
docker compose up --build
```

This starts Postgres (with pgvector), runs the Alembic migrations, and starts the API on `:8000` and the web app on `:5173`.

## Configuration

### API

Read from the environment or from `api/.env`. Every name takes the `RAG_PIPELINE_` prefix. Alembic reads the same settings, so migrations need the required ones too.

| Variable | Required | Default | Role |
|---|---|---|---|
| `RAG_PIPELINE_POSTGRES_DB_URL` | yes | — | Postgres URL for the app and Alembic, in the `postgresql+asyncpg://user:pass@host/db` form. For Neon, append `?ssl=require` and drop `sslmode` and `channel_binding`. |
| `RAG_PIPELINE_OPENAI_API_KEY` | yes | — | OpenAI key, used for embeddings and chat. |
| `RAG_PIPELINE_EMBEDDING_MODEL` | yes | — | OpenAI embedding model, e.g. `text-embedding-3-small`. |
| `RAG_PIPELINE_CLIENT_URL` | no | none | Origin allowed by CORS, e.g. `http://localhost:5173`. Leave unset when the web app and the API share a domain. |
| `RAG_PIPELINE_S3_BUCKET` | no | none | Bucket for uploaded files. When unset, files go to `api/uploads/`. |
| `RAG_PIPELINE_CHAT_MODEL` | no | `gpt-4o` | OpenAI chat model. |
| `RAG_PIPELINE_CHUNK_SIZE` | no | `1000` | Chunk size, in characters. |
| `RAG_PIPELINE_CHUNK_OVERLAP` | no | `200` | Overlap between chunks, in characters. |
| `RAG_PIPELINE_VECTOR_STORE_COLLECTION_NAME` | no | `file_embeddings` | pgvector collection name. |
| `RAG_PIPELINE_DEBUG` | no | `false` | Debug logs and SQL echo. |

With `RAG_PIPELINE_S3_BUCKET` set, boto3 finds AWS credentials and region on its own: your AWS profile locally, the function's role on Lambda.

### Web

Read by Vite at build time, from the environment or `web/.env`.

| Variable | Required | Role |
|---|---|---|
| `VITE_API_BASE_URL` | yes | Base URL of the API, `/api` included: `http://localhost:8000/api` locally, `/api` when the web app and the API share a domain. |

## Project structure

```
api/
  app/
    main.py          FastAPI app, lifespan, error handlers, routers
    core/            settings, DB engine/session/Base, dependency wiring, errors
    models/          model registry (imports every module's models for SQLAlchemy/Alembic)
    modules/
      files/         router, schemas, models, repository, service
      chat/          same for chats and messages
    rag/
      ingestion/     loaders (file -> documents) and pipeline (split, embed, store)
      retrieval.py   similarity search and embedding deletion
      generation.py  query rewriting and answer generation (OpenAI)
  alembic/           DB migrations

web/
  src/
    pages/           Upload, Files, Chat
    components/      shared UI pieces
```

## API

| Method | Route                        | Description                                        |
|--------|-------------------------------|-----------------------------------------------------|
| POST   | `/api/files/uploadfile`       | Upload a file, chunk + embed it (SSE progress)       |
| GET    | `/api/files`                  | List uploaded files                                  |
| DELETE | `/api/files`                  | Delete files (DB row, embeddings, and the file on disk) |
| POST   | `/api/files/{file_id}/reindex` | Re-chunk and re-embed a file that's already on disk  |
| POST   | `/api/chat`                   | Create a chat                                       |
| POST   | `/api/chat/message`           | Send a message, get an AI answer back               |
| GET    | `/api/chat/{chat_id}/messages` | Get a chat's message history                        |
