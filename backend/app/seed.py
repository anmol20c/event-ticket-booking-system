"""Seed an admin account and a set of demo events. Run: python -m app.seed.

Idempotent: existing admin / event codes are left untouched.
"""
from __future__ import annotations

import os
from datetime import timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, engine
from app.models import Event, User, utcnow
from app.security import hash_password

ADMIN_EMAIL = os.getenv("SEED_ADMIN_EMAIL", "admin@example.com")
ADMIN_PASSWORD = os.getenv("SEED_ADMIN_PASSWORD", "Admin@12345")

# (code, name, venue, category, days from now, hour, price, seats)
DEMO_EVENTS = [
    ("MUS-101", "Midnight Sitar Sessions", "Bharat Bhavan, Bhopal", "concert", 6, 19, 799, 120),
    ("MUS-102", "Indie Rooftop Live", "The Terrace, Mumbai", "concert", 11, 20, 1499, 80),
    ("MUS-103", "Monsoon Jazz Night", "Blue Frog, Pune", "concert", 19, 21, 999, 60),
    ("CNF-201", "DevSummit India 2027", "HICC, Hyderabad", "conference", 24, 9, 2999, 400),
    ("CNF-202", "Product Design Forum", "Taj Convention Centre, Bengaluru", "conference", 33, 10, 1999, 250),
    ("SPT-301", "City Derby: Bhopal FC vs Indore United", "TT Nagar Stadium, Bhopal", "sports", 8, 18, 350, 900),
    ("SPT-302", "Pro Kabaddi Finals", "Indira Gandhi Stadium, Delhi", "sports", 29, 19, 1200, 500),
    ("THR-401", "Hamlet (Hindi)", "Ravindra Bhawan, Bhopal", "theatre", 5, 18, 450, 90),
    ("THR-402", "The Mahabharata Retold", "NCPA, Mumbai", "theatre", 15, 19, 1800, 150),
    ("COM-501", "Stand-up Saturday", "Laughter Lounge, Chennai", "comedy", 9, 20, 600, 70),
    ("FST-601", "Sunburn Winter Festival", "Vagator, Goa", "festival", 45, 16, 4500, 2000),
    ("WRK-701", "Hands-on RAG Workshop", "T-Hub, Hyderabad", "workshop", 13, 11, 0, 40),
    ("MUS-104", "Last Night's Encore (sold out)", "Phoenix Arena, Kolkata", "concert", 3, 20, 1100, 1),
]


def seed(db: Session) -> dict[str, int]:
    created = {"users": 0, "events": 0}
    if db.scalar(select(User.id).where(User.email == ADMIN_EMAIL)) is None:
        db.add(User(name="Site Admin", email=ADMIN_EMAIL, password_hash=hash_password(ADMIN_PASSWORD), role="admin"))
        created["users"] += 1
    now = utcnow()
    for code, name, venue, category, days, hour, price, seats in DEMO_EVENTS:
        if db.scalar(select(Event.id).where(Event.code == code)):
            continue
        starts = (now + timedelta(days=days)).replace(hour=hour, minute=0, second=0, microsecond=0)
        db.add(Event(code=code, name=name, venue=venue, category=category, starts_at=starts,
                     price=price, seats_available=seats, capacity=seats))
        created["events"] += 1
    db.commit()
    return created


if __name__ == "__main__":  # pragma: no cover
    Base.metadata.create_all(engine)
    with SessionLocal() as session:
        print("Seeded:", seed(session))
