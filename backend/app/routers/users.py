from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.users import UserResponse, ProfileUpdate, PasswordChange
from app.core.security import hash_password, verify_password
from app.core.dependencies import get_current_user

from app.models.profile import UserProfile
from app.schemas.users import UserResponse, ProfileUpdate, PasswordChange, ExtraProfile

router = APIRouter()


# GET /users/me  -> view my profile
@router.get("/me", response_model=UserResponse)
def get_profile(current_user: User = Depends(get_current_user)):
    return UserResponse(
        id=current_user.id,
        name=current_user.name,
        email=current_user.email,
        role=current_user.role,
    )


# PUT /users/me  -> edit my name / email
@router.put("/me", response_model=UserResponse)
def update_profile(
    data: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # if the email is being changed, make sure nobody else already uses it
    if data.email != current_user.email:
        taken = db.query(User).filter(User.email == data.email).first()
        if taken:
            raise HTTPException(status_code=400, detail="Email is already registered.")

    current_user.name = data.name
    current_user.email = data.email
    db.commit()
    db.refresh(current_user)

    return UserResponse(
        id=current_user.id,
        name=current_user.name,
        email=current_user.email,
        role=current_user.role,
    )


# PUT /users/me/password  -> change my password
@router.put("/me/password")
def change_password(
    data: PasswordChange,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(data.current_password, current_user.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")

    current_user.password_hash = hash_password(data.new_password)
    db.commit()
    return {"message": "Password updated successfully."}

# GET /users/me/extra  -> favorite place + picture
@router.get("/me/extra", response_model=ExtraProfile)
def get_extra(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    p = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not p:
        return ExtraProfile()
    return ExtraProfile(favorite_place=p.favorite_place, avatar=p.avatar)


# PUT /users/me/extra  -> save favorite place + picture
@router.put("/me/extra", response_model=ExtraProfile)
def update_extra(
    data: ExtraProfile,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    p = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not p:
        p = UserProfile(user_id=current_user.id)
        db.add(p)

    p.favorite_place = data.favorite_place
    p.avatar = data.avatar
    db.commit()
    db.refresh(p)
    return ExtraProfile(favorite_place=p.favorite_place, avatar=p.avatar)