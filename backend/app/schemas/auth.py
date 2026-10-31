from pydantic import BaseModel 

class RegisterRequest(BaseModel): 
    name:str = "Chenda"
    email:str = "tepchenda70@gmail.com"
    password:str ="fuckyoumanIdontLikeYouBrother"