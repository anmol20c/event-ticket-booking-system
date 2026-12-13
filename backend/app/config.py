"""Application settings, read from environment variables at call time.

Reading lazily (instead of at import) keeps the settings easy to override in
tests and avoids hidden global state.
"""
from __future__ import annotations

import os
from dataclasses import dataclass

from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class Settings:
    database_url: str
    secret_key: str
    token_ttl_minutes: int
    admin_emails: frozenset[str]
    cors_origins: tuple[str, ...]


def get_settings() -> Settings:
    admins = os.getenv("ADMIN_EMAILS", "admin@example.com")
    origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    return Settings(
        database_url=os.getenv("DATABASE_URL", "sqlite:///./tickets.db"),
        secret_key=os.getenv("SECRET_KEY", "dev-only-change-me-in-production-32b!"),
        token_ttl_minutes=int(os.getenv("TOKEN_TTL_MINUTES", "120")),
        admin_emails=frozenset(e.strip().lower() for e in admins.split(",") if e.strip()),
        cors_origins=tuple(o.strip() for o in origins.split(",") if o.strip()),
    )
