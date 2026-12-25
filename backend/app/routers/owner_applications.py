
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func

from app.database import get_db
from app.core.dependencies import get_current_user, require_role
from app.models.user import User
from app.models.restaurant import Restaurant
from app.models.owner_application import OwnerApplication
from app.schemas.owner_application import (
    OwnerApplicationCreate,
    OwnerApplicationResponse,
)

router = APIRouter(tags=["Owner Applications"])


# 1. Customer submits an owner application
@router.post(
    "/",
    response_model=OwnerApplicationResponse,
    status_code=status.HTTP_201_CREATED,
)
@router.post(
    "",
    response_model=OwnerApplicationResponse,
    status_code=status.HTTP_201_CREATED,
    include_in_schema=False,
)
def apply_to_become_owner(
    application_data: OwnerApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("customer")),
):
    existing_application = db.query(OwnerApplication).filter(
        OwnerApplication.user_id == current_user.id,
        OwnerApplication.status == "pending",
    ).first()

    if existing_application:
        raise HTTPException(
            status_code=400,
            detail="You already have a pending application.",
        )

    application = OwnerApplication(
        user_id=current_user.id,
        restaurant_name=application_data.restaurant_name,
        description=application_data.description,
        address=application_data.address,
        phone=application_data.phone,
        status="pending",
    )

    try:
        db.add(application)
        db.commit()
        db.refresh(application)
    except Exception:
        db.rollback()
        raise

    return application


# 2. Customer checks their own applications
@router.get("/my", response_model=list[OwnerApplicationResponse])
def get_my_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(OwnerApplication)
        .options(joinedload(OwnerApplication.user))
        .filter(OwnerApplication.user_id == current_user.id)
        .order_by(OwnerApplication.created_at.desc())
        .all()
    )


# 3. Admin views all applications
@router.get("/", response_model=list[OwnerApplicationResponse])
@router.get("", response_model=list[OwnerApplicationResponse], include_in_schema=False)
def get_all_applications(
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    return (
        db.query(OwnerApplication)
        .options(joinedload(OwnerApplication.user))
        .order_by(OwnerApplication.created_at.desc())
        .all()
    )


# 4. Admin approves an application
@router.put(
    "/{application_id}/approve",
    response_model=OwnerApplicationResponse,
)
def approve_application(
    application_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    application = (
        db.query(OwnerApplication)
        .options(joinedload(OwnerApplication.user))
        .filter(OwnerApplication.id == application_id)
        .first()
    )

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found.",
        )

    if application.status != "pending":
        raise HTTPException(
            status_code=400,
            detail="This application has already been reviewed.",
        )

    applicant = db.query(User).filter(
        User.id == application.user_id
    ).first()

    if not applicant:
        raise HTTPException(
            status_code=404,
            detail="Applicant not found.",
        )

    if applicant.role != "customer":
        raise HTTPException(
            status_code=400,
            detail="This user is not a customer.",
        )

    try:
        # Change customer role to owner
        applicant.role = "owner"

        # Create restaurant for the new owner
        restaurant = Restaurant(
            owner_id=applicant.id,
            name=application.restaurant_name,
            description=application.description,
            address=application.address,
            phone=application.phone,
        )

        db.add(restaurant)

        # Update application status
        application.status = "approved"
        application.reviewed_at = func.now()

        # Save all changes together
        db.commit()
        db.refresh(application)

    except Exception:
        db.rollback()
        raise

    return application


# 5. Admin rejects an application
@router.put(
    "/{application_id}/reject",
    response_model=OwnerApplicationResponse,
)
def reject_application(
    application_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    application = (
        db.query(OwnerApplication)
        .options(joinedload(OwnerApplication.user))
        .filter(OwnerApplication.id == application_id)
        .first()
    )

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found.",
        )

    if application.status != "pending":
        raise HTTPException(
            status_code=400,
            detail="This application has already been reviewed.",
        )

    try:
        application.status = "rejected"
        application.reviewed_at = func.now()

        db.commit()
        db.refresh(application)

    except Exception:
        db.rollback()
        raise

    return application


# 6. Admin deletes an application
@router.delete("/{application_id}")
def delete_application(
    application_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    application = (
        db.query(OwnerApplication)
        .filter(OwnerApplication.id == application_id)
        .first()
    )

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found.",
        )

    try:
        db.delete(application)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return {"message": "Application deleted successfully."}
