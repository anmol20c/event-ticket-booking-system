"""Booking and cancellation rules.

Seat changes are conditional single-statement UPDATEs, so two simultaneous
requests can never oversell an event or return the same tickets twice.
"""
from __future__ import annotations

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.errors import Conflict, Forbidden, NotFound
from app.models import Booking, Event, User, utcnow


def _seats_left_message(left: int) -> str:
    return f"Only {left} seat{'s' if left != 1 else ''} left for this event"


def book_tickets(db: Session, user: User, event_id: int, tickets: int) -> Booking:
    event = db.get(Event, event_id)
    if event is None:
        raise NotFound("Event not found")
    if event.has_started:
        raise Conflict("This event has already started and can no longer be booked")
    if event.is_sold_out:
        raise Conflict("This event is sold out")
    if tickets > event.seats_available:
        raise Conflict(_seats_left_message(event.seats_available))

    # The guard in the WHERE clause is what actually prevents overselling.
    claimed = db.execute(
        update(Event)
        .where(Event.id == event_id, Event.seats_available >= tickets, Event.starts_at > utcnow())
        .values(seats_available=Event.seats_available - tickets)
    )
    if claimed.rowcount != 1:
        db.rollback()
        raise Conflict("Those seats were just taken, please try again")

    booking = Booking(
        user_id=user.id, event_id=event_id, tickets=tickets,
        unit_price=event.price, total_price=round(event.price * tickets, 2),
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    db.refresh(event)
    return booking


def list_user_bookings(db: Session, user: User) -> list[Booking]:
    stmt = select(Booking).where(Booking.user_id == user.id).order_by(Booking.booked_at.desc(), Booking.id.desc())
    return list(db.scalars(stmt).unique())


def cancel_booking(db: Session, user: User, booking_id: int) -> Booking:
    booking = db.get(Booking, booking_id)
    if booking is None:
        raise NotFound("Booking not found")
    if booking.user_id != user.id:
        raise Forbidden("You can only cancel your own bookings")
    if booking.status == "cancelled":
        raise Conflict("This booking is already cancelled")
    if booking.event.has_started:
        raise Conflict("This event has already started, so the booking can no longer be cancelled")

    flipped = db.execute(
        update(Booking)
        .where(Booking.id == booking_id, Booking.status == "confirmed")
        .values(status="cancelled", cancelled_at=utcnow())
    )
    if flipped.rowcount != 1:  # a concurrent request cancelled it first
        db.rollback()
        raise Conflict("This booking is already cancelled")
    db.execute(
        update(Event).where(Event.id == booking.event_id).values(seats_available=Event.seats_available + booking.tickets)
    )
    db.commit()
    db.refresh(booking)
    db.refresh(booking.event)
    return booking
