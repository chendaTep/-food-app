from typing import Optional

from pydantic import BaseModel, ConfigDict


# 1. Shape of data sent WHEN CREATING a restaurant
class RestaurantCreate(BaseModel):
    name: str
    description: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    image_url: Optional[str] = None


# 2. Shape of data SENT BACK TO THE FRONTEND
class RestaurantResponse(BaseModel):
    id: int
    owner_id: int
    name: str
    description: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    image_url: Optional[str] = None
    is_active: bool

    # Allows SQLAlchemy database models to convert into Pydantic models automatically
    model_config = ConfigDict(from_attributes=True)