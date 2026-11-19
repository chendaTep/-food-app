from pydantic import BaseModel, Field
from typing import Optional

class UserResponse(BaseModel): 
    id: int 
    name: str
    email: str
    role: str
 

class LoginRespone(BaseModel): 
    id: int 
    name: str
    email: str
    role: str
    access_token: str

class ProfileUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(min_length=3, max_length=255)


class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(min_length=6)

class ExtraProfile(BaseModel):
    favorite_place: Optional[str] = Field(default=None, max_length=150)
    avatar: Optional[str] = Field(default=None, max_length=60000)