"""Database engine, session factory and declarative base."""
from __future__ import annotations

from collections.abc import Iterator

from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import get_settings


class Base(DeclarativeBase):
    """Base class for all ORM models."""


def make_engine(url: str) -> Engine:
    """Create an engine; SQLite gets foreign-key enforcement switched on."""
    # Render may provide postgres://; SQLAlchemy uses the postgresql+psycopg dialect.\n    if url.startswith("postgres://"):\n        url = url.replace("postgres://", "postgresql+psycopg://", 1)\n    elif url.startswith("postgresql://"):\n        url = url.replace("postgresql://", "postgresql+psycopg://", 1)\n    is_sqlite = url.startswith("sqlite")
    engine = create_engine(url, connect_args={"check_same_thread": False} if is_sqlite else {})
    if is_sqlite:

        @event.listens_for(engine, "connect")
        def _enable_fk(dbapi_connection, _record):  # pragma: no cover - trivial
            dbapi_connection.execute("PRAGMA foreign_keys=ON")

    return engine


engine = make_engine(get_settings().database_url)
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)


def get_db() -> Iterator[Session]:
    """FastAPI dependency yielding a session that is always closed."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
