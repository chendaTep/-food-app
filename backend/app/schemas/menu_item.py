
from decimal import Decimal
from pydantic import BaseModel, ConfigDict,Field


class MenuItemResponse(BaseModel):
    id: int
    restaurant_id: int
    name: str
    description: str | None = None
    price: Decimal
    category: str | None = None
    is_available: bool

    model_config = ConfigDict(from_attributes=True)
  


class MenuItemCreate(BaseModel):
    restaurant_id: int
    name: str = Field(min_length=1, max_length=100)
    description: str | None = None
    price: Decimal = Field(gt=0)
    category: str | None = None
    is_available: bool = True