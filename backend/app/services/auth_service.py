"""User registration and credential checking."""
from __future__ import annotations

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import get_settings
from app.errors import Conflict, Unauthorized
from app.models import User
from app.schemas import RegisterIn
from app.security import hash_password, verify_password


def register_user(db: Session, data: RegisterIn) -> User:
    role = "admin" if data.email in get_settings().admin_emails else "user"
    user = User(name=data.name, email=data.email, password_hash=hash_password(data.password), role=role)
    db.add(user)
    try:
        db.commit()
    except IntegrityError:  # unique index also protects against races
        db.rollback()
        raise Conflict("This email is already registered") from None
    return user


def authenticate(db: Session, email: str, password: str) -> User:
    user = db.scalar(select(User).where(User.email == email))
    # Same error for unknown user and wrong password: never reveal which emails exist.
    if user is None or not verify_password(password, user.password_hash):
        raise Unauthorized("Invalid email or password")
    return user
