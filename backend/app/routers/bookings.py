"""Booking endpoints."""
from __future__ import annotations

from fastapi import APIRouter

from app.deps import DB, CurrentUser
from app.schemas import BookIn, BookingOut
from app.services import booking_service

router = APIRouter(tags=["bookings"])


@router.post("/api/events/{event_id}/book", response_model=BookingOut, status_code=201)
def book(event_id: int, data: BookIn, db: DB, user: CurrentUser):
    return booking_service.book_tickets(db, user, event_id, data.tickets)


@router.get("/api/bookings/me", response_model=list[BookingOut])
def my_bookings(db: DB, user: CurrentUser):
    return booking_service.list_user_bookings(db, user)


@router.post("/api/bookings/{booking_id}/cancel", response_model=BookingOut)
def cancel(booking_id: int, db: DB, user: CurrentUser):
    return booking_service.cancel_booking(db, user, booking_id)
