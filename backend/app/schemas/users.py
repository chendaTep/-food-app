from pydantic import BaseModel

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