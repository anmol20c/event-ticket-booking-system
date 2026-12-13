"""Event business logic: CRUD, unique codes, atomic seat changes and search."""
from __future__ import annotations

from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.errors import Conflict, NotFound
from app.models import Event, utcnow
from app.schemas import EventCreate, EventUpdate


def _duplicate_code(code: str) -> Conflict:
    return Conflict(f"An event with code '{code}' already exists")


def get_event(db: Session, event_id: int) -> Event:
    event = db.get(Event, event_id)
    if event is None:
        raise NotFound("Event not found")
    return event


def create_event(db: Session, data: EventCreate) -> Event:
    if db.scalar(select(Event.id).where(Event.code == data.code)):
        raise _duplicate_code(data.code)
    event = Event(**data.model_dump(), capacity=data.seats_available)
    db.add(event)
    try:
        db.commit()
    except IntegrityError:  # lost a race with a concurrent insert
        db.rollback()
        raise _duplicate_code(data.code) from None
    return event


def update_event(db: Session, event_id: int, data: EventUpdate) -> Event:
    event = get_event(db, event_id)
    changes = data.model_dump(exclude_unset=True)
    new_code = changes.get("code")
    if new_code and db.scalar(select(Event.id).where(Event.code == new_code, Event.id != event_id)):
        raise _duplicate_code(new_code)
    for field, value in changes.items():
        setattr(event, field, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise _duplicate_code(new_code or event.code) from None
    return event


def delete_event(db: Session, event_id: int) -> None:
    db.delete(get_event(db, event_id))
    db.commit()


def add_seats(db: Session, event_id: int, seats: int) -> Event:
    """Atomically add seats (single UPDATE, no read-modify-write race)."""
    get_event(db, event_id)
    db.execute(
        update(Event)
        .where(Event.id == event_id)
        .values(seats_available=Event.seats_available + seats, capacity=Event.capacity + seats)
    )
    db.commit()
    return db.get(Event, event_id, populate_existing=True)


def _like(term: str) -> str:
    escaped = term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"


def search_events(
    db: Session,
    *,
    q: str | None = None,
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    include_past: bool = False,
) -> list[Event]:
    """Return events matching all supplied filters, soonest first."""
    stmt = select(Event)
    if not include_past:
        stmt = stmt.where(Event.starts_at > utcnow())
    if q:
        pattern = _like(q)
        stmt = stmt.where(
            Event.name.ilike(pattern, escape="\\")
            | Event.venue.ilike(pattern, escape="\\")
            | Event.code.ilike(pattern, escape="\\")
        )
    if name:
        stmt = stmt.where(Event.name.ilike(_like(name), escape="\\"))
    if venue:
        stmt = stmt.where(Event.venue.ilike(_like(venue), escape="\\"))
    if category:
        stmt = stmt.where(Event.category == category.lower())
    if date_from is not None:
        stmt = stmt.where(Event.starts_at >= date_from)
    if date_to is not None:
        stmt = stmt.where(Event.starts_at <= date_to)
    if min_price is not None:
        stmt = stmt.where(Event.price >= min_price)
    if max_price is not None:
        stmt = stmt.where(Event.price <= max_price)
    return list(db.scalars(stmt.order_by(Event.starts_at, Event.id)))
