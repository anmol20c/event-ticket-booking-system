"""Pydantic request/response schemas."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator


class RegisterIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

    @field_validator("name")
    @classmethod
    def _strip_name(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("must not be blank")
        return v

    @field_validator("email")
    @classmethod
    def _lower_email(cls, v: str) -> str:
        return v.lower()


class LoginIn(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def _lower_email(cls, v: str) -> str:
        return v.strip().lower()


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: str
    created_at: datetime


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --------------------------------------------------------------------------- events
Category = Literal["concert", "conference", "sports", "theatre", "festival", "comedy", "workshop", "other"]
Seats = Field(strict=True, ge=0, le=1_000_000)


def _as_utc(v: datetime) -> datetime:
    return v.replace(tzinfo=timezone.utc) if v.tzinfo is None else v.astimezone(timezone.utc)


def _clean_text(v: str) -> str:
    v = v.strip()
    if not v:
        raise ValueError("must not be blank")
    return v


class EventBase(BaseModel):
    """Validation shared by create and update."""

    @field_validator("code", "name", "venue", check_fields=False)
    @classmethod
    def _text(cls, v):
        return v if v is None else _clean_text(v)

    @field_validator("code", check_fields=False)
    @classmethod
    def _upper_code(cls, v):
        return v if v is None else v.upper()

    @field_validator("starts_at", check_fields=False)
    @classmethod
    def _utc(cls, v):
        return v if v is None else _as_utc(v)

    @field_validator("price", check_fields=False)
    @classmethod
    def _round_price(cls, v):
        return v if v is None else round(v, 2)


class EventCreate(EventBase):
    code: str = Field(max_length=30)
    name: str = Field(max_length=120)
    venue: str = Field(max_length=120)
    category: Category
    starts_at: datetime
    price: float = Field(ge=0, le=1_000_000)
    seats_available: int = Seats


class EventUpdate(EventBase):
    """Partial update: only supplied fields change (seats go through add-seats)."""

    code: str | None = Field(default=None, max_length=30)
    name: str | None = Field(default=None, max_length=120)
    venue: str | None = Field(default=None, max_length=120)
    category: Category | None = None
    starts_at: datetime | None = None
    price: float | None = Field(default=None, ge=0, le=1_000_000)

    @model_validator(mode="after")
    def _no_nulls(self):
        for field in self.model_fields_set:
            if getattr(self, field) is None:
                raise ValueError(f"{field} cannot be null")
        return self


class AddSeatsIn(BaseModel):
    seats: int = Field(strict=True, ge=1, le=1_000_000)


class EventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    price: float
    seats_available: int
    capacity: int
    status: str
    is_sold_out: bool


# ------------------------------------------------------------------------- bookings
class BookIn(BaseModel):
    tickets: int = Field(strict=True, ge=1, le=1_000_000, description="Whole number, at least 1")


class BookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event: EventOut
    tickets: int
    unit_price: float
    total_price: float
    status: str
    booked_at: datetime
    cancelled_at: datetime | None
    can_cancel: bool
