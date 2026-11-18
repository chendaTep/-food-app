
from decimal import Decimal
from pydantic import BaseModel, ConfigDict


class MenuItemResponse(BaseModel):
    id: int
    restaurant_id: int
    name: str
    description: str | None = None
    price: Decimal
    category: str | None = None
    is_available: bool

    model_config = ConfigDict(from_attributes=True)