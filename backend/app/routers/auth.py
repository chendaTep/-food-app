from fastapi import APIRouter, Depends , HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.auth import RegisterRequest , LoginRequest
from app.models.user import User
from app.core.security import hash_password , verify_password , create_access_token
from app.schemas.users import UserResponse , LoginRespone

router = APIRouter( 
                   prefix="/auth",
                   tags=["Authentication"]
                   )

@router.post("/register",response_model= UserResponse)
def register_user (
    user: RegisterRequest, 
    db : Session = Depends(get_db)
):
    existing_user = db.query(User).filter(User.email == user.email).first() 
    
    if existing_user : 
        # raise stops the current function immediately.
        raise HTTPException ( 
                             status_code=400, # 400 = bad request 
                             detail="Email is already registered.")
        
    hashed_password = hash_password(user.password)
    
    new_user = User(
        name = user.name,
        email = user.email,
        password_hash = hashed_password
    )
    db.add(new_user) 
    db.commit()
    db.refresh(new_user) # reload DB-generated values such as id, role, and created_at
    
    return UserResponse(
        id= new_user.id, 
        name= new_user.name,
        email= new_user.email, 
        role= new_user.role 
<<<<<<< HEAD
    )
=======
    )



@router.post("/login")
def login_user (
    user:LoginRequest, 
    db : Session = Depends(get_db)
): 
   found_user = db.query(User).filter(User.email == user.email).first()
   
   if not found_user:
       raise HTTPException (
           status_code=401 , # 401 == Unauthorized
           detail="Invalid email or password."
       ) 
   verified_password = verify_password(user.password,found_user.password_hash) 
   
   if not verified_password: 
        raise HTTPException (
                  status_code=401, # 401 == Unauthorized
                  detail="Invalid email or password."
              ) 
   access_token = create_access_token({"sub": str(found_user.id)})
   
   return LoginRespone(
        id= found_user.id, 
        name= found_user.name,
        email= found_user.email, 
        role= found_user.role , 
        access_token=access_token
    )
>>>>>>> 862262e182f42f41a35f8a5351aebea0cada4dbb
