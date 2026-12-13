"""Event endpoints (all authenticated; writes are admin-only)."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Query, Response

from app.deps import DB, AdminUser, CurrentUser
from app.errors import Unprocessable
from app.schemas import AddSeatsIn, EventCreate, EventOut, EventUpdate
from app.services import event_service

router = APIRouter(prefix="/api/events", tags=["events"])


def _utc(v: datetime | None) -> datetime | None:
    if v is not None and v.tzinfo is None:
        return v.replace(tzinfo=timezone.utc)
    return v


@router.post("", response_model=EventOut, status_code=201)
def create_event(data: EventCreate, db: DB, _: AdminUser):
    return event_service.create_event(db, data)


@router.get("", response_model=list[EventOut])
def list_events(db: DB, _: CurrentUser):
    """All upcoming events, soonest first."""
    return event_service.search_events(db)


@router.get("/search", response_model=list[EventOut])
def search_events(
    db: DB,
    _: CurrentUser,
    q: Annotated[str | None, Query(description="Free text over name, venue and code")] = None,
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    min_price: Annotated[float | None, Query(ge=0)] = None,
    max_price: Annotated[float | None, Query(ge=0)] = None,
    include_past: bool = False,
):
    if min_price is not None and max_price is not None and min_price > max_price:
        raise Unprocessable("min_price must not exceed max_price")
    date_from, date_to = _utc(date_from), _utc(date_to)
    if date_from and date_to and date_from > date_to:
        raise Unprocessable("date_from must not be after date_to")
    return event_service.search_events(
        db, q=q, name=name, venue=venue, category=category, date_from=date_from,
        date_to=date_to, min_price=min_price, max_price=max_price, include_past=include_past,
    )


@router.get("/{event_id}", response_model=EventOut)
def get_event(event_id: int, db: DB, _: CurrentUser):
    return event_service.get_event(db, event_id)


@router.put("/{event_id}", response_model=EventOut)
def update_event(event_id: int, data: EventUpdate, db: DB, _: AdminUser):
    return event_service.update_event(db, event_id, data)


@router.delete("/{event_id}", status_code=204)
def delete_event(event_id: int, db: DB, _: AdminUser):
    event_service.delete_event(db, event_id)
    return Response(status_code=204)


@router.post("/{event_id}/add-seats", response_model=EventOut)
def add_seats(event_id: int, data: AddSeatsIn, db: DB, _: AdminUser):
    return event_service.add_seats(db, event_id, data.seats)
