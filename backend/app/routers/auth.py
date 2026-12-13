"""Authentication endpoints."""
from __future__ import annotations

from fastapi import APIRouter

from app.deps import DB, CurrentUser
from app.schemas import LoginIn, RegisterIn, TokenOut, UserOut
from app.security import create_access_token
from app.services import auth_service

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=UserOut, status_code=201)
def register(data: RegisterIn, db: DB):
    return auth_service.register_user(db, data)


@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, db: DB):
    user = auth_service.authenticate(db, data.email, data.password)
    return TokenOut(access_token=create_access_token(user.id), user=user)


@router.get("/me", response_model=UserOut)
def me(user: CurrentUser):
    return user
