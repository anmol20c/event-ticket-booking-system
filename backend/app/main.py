"""FastAPI application factory."""
from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.seed import seed
from app.errors import register_error_handlers
from app.routers import auth, bookings, events


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)  # create tables on first run
    with SessionLocal() as session:
        seed(session)  # idempotent demo data + admin account for a fresh deployment
    yield


def create_app() -> FastAPI:
    app = FastAPI(title="Event Ticket Booking API", version="1.0.0", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=list(get_settings().cors_origins),
        allow_methods=["*"],
        allow_headers=["*"],
    )
    register_error_handlers(app)
    app.include_router(auth.router)
    app.include_router(events.router)
    app.include_router(bookings.router)

    @app.get("/api/health", tags=["meta"])
    def health() -> dict:
        return {"status": "ok"}

    return app


app = create_app()
