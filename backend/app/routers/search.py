from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.restaurant import Restaurant
from app.schemas.restaurant import RestaurantResponse

router = APIRouter(tags=["Search"])


@router.get("", response_model=List[RestaurantResponse])
def search_restaurants(
    q: str = "",
    address: str = "",
    db: Session = Depends(get_db),
):
    query = db.query(Restaurant)

    if q:
        query = query.filter(
            or_(
                Restaurant.name.ilike(f"%{q}%"),
                Restaurant.description.ilike(f"%{q}%"),
            )
        )

    if address:
        query = query.filter(Restaurant.address.ilike(f"%{address}%"))

    return query.all()