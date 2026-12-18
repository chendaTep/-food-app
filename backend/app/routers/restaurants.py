from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import require_role
from app.database import get_db
from app.models.restaurant import Restaurant
from app.models.user import User
from app.schemas.restaurant import RestaurantCreate, RestaurantResponse

router = APIRouter()


@router.get("", response_model=List[RestaurantResponse])
@router.get("/", response_model=List[RestaurantResponse], include_in_schema=False)
def list_restaurants(db: Session = Depends(get_db)):
    restaurants = db.query(Restaurant).filter(Restaurant.is_active == True).all()
    return restaurants


@router.post("", response_model=RestaurantResponse, status_code=201)
@router.post("/", response_model=RestaurantResponse, status_code=201, include_in_schema=False)
def create_restaurant(
    data: RestaurantCreate,
    user: User = Depends(require_role("owner", "admin")),
    db: Session = Depends(get_db),
):
    restaurant = Restaurant(**data.model_dump(), owner_id=user.id)
    db.add(restaurant)
    db.commit()
    db.refresh(restaurant)
    return restaurant


@router.get("/{restaurant_id}", response_model=RestaurantResponse)
def get_restaurant(restaurant_id: int, db: Session = Depends(get_db)):
    restaurant = (
        db.query(Restaurant)
        .filter(Restaurant.id == restaurant_id, Restaurant.is_active == True)
        .first()
    )
    if restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant