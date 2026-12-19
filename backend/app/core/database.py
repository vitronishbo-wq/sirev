import os
import ssl
from typing import AsyncGenerator
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse

from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase


def _sanitize_neon_async_url(raw_url: str) -> tuple[str, dict]:
    if raw_url.startswith("postgres://"):
        raw_url = raw_url.replace("postgres://", "postgresql+asyncpg://", 1)
    elif raw_url.startswith("postgresql://") and "+asyncpg" not in raw_url:
        raw_url = raw_url.replace("postgresql://", "postgresql+asyncpg://", 1)

    parsed = urlparse(raw_url)
    query = parse_qs(parsed.query, keep_blank_values=True)

    # Strip channel_binding and normalize sslmode for asyncpg compatibility
    query.pop("channel_binding", None)
    sslmode_vals = query.pop("sslmode", None)
    ssl_vals = query.pop("ssl", None)

    connect_args: dict = {}
    requires_ssl = (
        (sslmode_vals and sslmode_vals[0] in ("require", "verify-ca", "verify-full"))
        or (ssl_vals and ssl_vals[0] in ("true", "1", "require"))
        or ("neon.tech" in (parsed.hostname or ""))
    )

    if requires_ssl:
        ssl_ctx = ssl.create_default_context()
        connect_args["ssl"] = ssl_ctx

    clean_query = urlencode({k: v[0] for k, v in query.items()})
    clean_url = urlunparse(parsed._replace(query=clean_query))
    return clean_url, connect_args


RAW_DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+asyncpg://postgres:postgres@localhost:5432/sirev-db",
)

DATABASE_URL, CONNECT_ARGS = _sanitize_neon_async_url(RAW_DATABASE_URL)

engine: AsyncEngine = create_async_engine(
    DATABASE_URL,
    echo=os.getenv("SQL_ECHO", "false").lower() == "true",
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=10,
    pool_recycle=300,
    connect_args=CONNECT_ARGS,
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
)


class Base(DeclarativeBase):
    pass


async def init_demo_schema_if_isolated() -> None:
    """Permit create_all strictly in isolated disposable demo databases."""
    is_demo = os.getenv("SIREV_DEMO_MODE", "false").lower() == "true"
    is_isolated_db = os.getenv("DEMO_ISOLATED_DB", "false").lower() == "true"
    if not (is_demo and is_isolated_db):
        return

    # Import models to ensure metadata registration before create_all
    import app.models.domain  # noqa: F401

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
