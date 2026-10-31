from pydantic import BaseModel 

class RegisterRequest(BaseModel): 
    name:str = "Test User"
    email:str = "test@gmail.com"
    password:str = "12345Testing"
    
    

class LoginRequest(BaseModel): 
    email:str 
    password:str 
    