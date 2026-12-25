from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class OwnerApplicationCreate(BaseModel):
    restaurant_name: str = Field(min_length=2, max_length=150)
    description: str | None = None
    address: str = Field(min_length=5, max_length=255)
    phone: str = Field(min_length=5, max_length=30)


class OwnerApplicationResponse(BaseModel):
    id: int
    user_id: int
    applicant_name: str | None = None
    applicant_email: str | None = None
    restaurant_name: str
    description: str | None
    address: str
    phone: str
    status: str
    created_at: datetime
    reviewed_at: datetime | None

    model_config = ConfigDict(from_attributes=True)