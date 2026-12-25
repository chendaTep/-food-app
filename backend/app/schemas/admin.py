from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class AdminStatsResponse(BaseModel):
    total_users: int
    customers_count: int
    owners_count: int
    admins_count: int
    total_restaurants: int
    active_restaurants: int
    inactive_restaurants: int
    total_orders: int
    pending_orders: int
    delivered_orders: int
    cancelled_orders: int
    total_revenue: Decimal
    pending_applications: int


class AdminUserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: datetime | None = None
    restaurants_count: int = 0
    orders_count: int = 0

    model_config = ConfigDict(from_attributes=True)


class AdminUserUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    email: EmailStr | None = None
    role: Literal["customer", "owner", "admin"] | None = None

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Name cannot be blank.")
        return cleaned

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, value: str | None) -> str | None:
        if isinstance(value, str):
            return value.strip().lower()
        return value


class AdminRestaurantCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    description: str | None = None
    address: str = Field(min_length=1, max_length=255)
    phone: str | None = Field(default=None, max_length=30)
    image_url: str | None = Field(default=None, max_length=500)
    owner_id: int | None = None
    is_active: bool = True

    @field_validator("name", "address")
    @classmethod
    def validate_required_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned


class AdminRestaurantUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=150)
    description: str | None = None
    address: str | None = Field(default=None, min_length=1, max_length=255)
    phone: str | None = Field(default=None, max_length=30)
    image_url: str | None = Field(default=None, max_length=500)
    owner_id: int | None = None
    is_active: bool | None = None

    @field_validator("name", "address")
    @classmethod
    def validate_optional_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned


class AdminRestaurantResponse(BaseModel):
    id: int
    owner_id: int
    owner_name: str | None = None
    owner_email: str | None = None
    name: str
    description: str | None = None
    address: str | None = None
    phone: str | None = None
    image_url: str | None = None
    is_active: bool
    created_at: datetime | None = None
    menu_count: int = 0
    orders_count: int = 0


class AdminMenuItemResponse(BaseModel):
    id: int
    restaurant_id: int
    name: str
    description: str | None = None
    price: Decimal
    image_url: str | None = None
    is_available: bool

    model_config = ConfigDict(from_attributes=True)


class AdminMenuItemUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=150)
    description: str | None = None
    price: Decimal | None = Field(default=None, gt=0)
    image_url: str | None = Field(default=None, max_length=500)
    is_available: bool | None = None


class AdminOrderItemResponse(BaseModel):
    id: int
    menu_item_id: int
    menu_item_name: str
    quantity: int
    price: Decimal


class AdminPaymentSummary(BaseModel):
    id: int
    amount: Decimal
    method: str
    status: str
    paid_at: datetime | None = None


class AdminOrderResponse(BaseModel):
    id: int
    user_id: int
    customer_name: str | None = None
    customer_email: str | None = None
    restaurant_id: int
    restaurant_name: str | None = None
    delivery_address: str
    status: str
    total: Decimal
    created_at: datetime | None = None
    items: list[AdminOrderItemResponse] = []
    payment: AdminPaymentSummary | None = None


class AdminOrderStatusUpdate(BaseModel):
    status: Literal["pending", "preparing", "on_the_way", "delivered", "cancelled"]
