from pydantic import BaseModel
from typing import Optional

# 1. Shape of data sent WHEN CREATING a restaurant
class RestaurantCreate(BaseModel):
    name: str
    description: Optional[str] = None
    address: str
    phone: Optional[str] = None

# 2. Shape of data SENT BACK TO THE FRONTEND
class RestaurantResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    address: str
    phone: Optional[str] = None
    owner_id: int

    class Config:
        from_attributes = True  # Allows SQLAlchemy database models to convert into Pydantic models automatically