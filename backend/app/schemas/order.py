
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, AliasPath


# 1. Information for one food item
class OrderItemCreate(BaseModel):
    menu_item_id: int
    quantity: int = Field(gt=0)


# 2. Information for the complete order
class OrderCreate(BaseModel):
    restaurant_id: int
    delivery_address: str = Field(min_length=5, max_length=500)
    items: list[OrderItemCreate] = Field(min_length=1)


# 3. Payment information
class PaymentOrderResponse(BaseModel):
    id: int
    amount: Decimal
    method: str
    status: str
    paid_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


# 4. Information for one food item in an order
class OrderItemResponse(BaseModel):
    id: int
    menu_item_id: int
    menu_item_name: str = Field(
        validation_alias=AliasPath("menu_item", "name")
    )
    quantity: int
    price: Decimal

    model_config = ConfigDict(from_attributes=True)


# 5. Complete order information
class OrderResponse(BaseModel):
    id: int
    user_id: int
    restaurant_id: int
    delivery_address: str
    status: str
    total: Decimal
    created_at: datetime
    items: list[OrderItemResponse]
    payment: PaymentOrderResponse | None = None

    model_config = ConfigDict(from_attributes=True)
