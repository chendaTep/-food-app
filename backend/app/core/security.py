from pwdlib import PasswordHash
import jwt
from datetime import datetime, timedelta , timezone
from app.core.config import settings

password_hash = PasswordHash.recommended() 


def hash_password(password:str) -> str : 
    return password_hash.hash(password) 



def verify_password(user_password:str, hashed_password:str ): 
    return password_hash.verify(user_password,hashed_password)


def create_access_token(data:dict) -> str: 
    to_encode = data.copy()
    
    expire = datetime.now(timezone.utc) + timedelta( minutes= settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode["exp"] = expire
    
    return jwt.encode(
        to_encode,
        settings.SECRET_KEY, 
        algorithm=settings.ALGORITHM
    )