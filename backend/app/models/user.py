import uuid
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class UserRole(str, Enum):
    ADMIN = "admin"
    STAFF = "staff"


class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    role: UserRole
    phone: str
    latitude: float = Field(alias="lat")
    longitude: float = Field(alias="long")
    assigned_zone: str = "Camera-1"
    is_active: bool = True

    class Config:
        populate_by_name = True


class UserLogin(BaseModel):
    email: str
    password: str


class LocationUpdate(BaseModel):
    user_id: str
    latitude: float = Field(alias="lat")
    longitude: float = Field(alias="long")

    class Config:
        populate_by_name = True


class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    role: UserRole
    phone: str
    latitude: float
    longitude: float
    assigned_zone: str = "Camera-1"
    password_hash: str
    is_active: bool = True


class PublicUser(BaseModel):
    id: str
    name: str
    email: str
    role: UserRole
    phone: str
    latitude: float
    longitude: float
    assigned_zone: str
    is_active: bool


def to_public_user(user: User) -> PublicUser:
    return PublicUser(
        id=user.id,
        name=user.name,
        email=user.email,
        role=user.role,
        phone=user.phone,
        latitude=user.latitude,
        longitude=user.longitude,
        assigned_zone=user.assigned_zone,
        is_active=user.is_active,
    )
