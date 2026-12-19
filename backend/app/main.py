import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from app.api.v1.endpoints import router as v1_router
from app.core.database import engine, init_demo_schema_if_isolated

logger = logging.getLogger("sirev.bff")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        await init_demo_schema_if_isolated()
    except Exception as exc:
        logger.warning("Isolated demo schema check skipped: %s", exc)
    yield
    await engine.dispose()


app = FastAPI(
    title="SIREV BFF API",
    version="1.0.0",
    docs_url="/documented",
    redoc_url=None,
    lifespan=lifespan,
)

is_demo_mode = os.getenv("SIREV_DEMO_MODE", "false").lower() == "true"
default_origins = "https://sirev.web.app,https://pulse-15207.web.app,http://localhost:5173"
allowed_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", default_origins).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=not is_demo_mode,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Demo-Token"],
)
app.add_middleware(GZipMiddleware, minimum_size=512)

app.include_router(v1_router)
