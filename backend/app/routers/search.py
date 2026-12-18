
from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.restaurant import Restaurant
from app.schemas.restaurant import RestaurantResponse

router = APIRouter(tags=["Search"])


@router.get("", response_model=List[RestaurantResponse])
@router.get("/", response_model=List[RestaurantResponse], include_in_schema=False)
def search_restaurants(
    q: str = "",
    address: str = "",
    db: Session = Depends(get_db),
):
    # Start with active restaurants only
    query = db.query(Restaurant).filter(
        Restaurant.is_active.is_(True)
    )

    # Search by partial restaurant name or description
    if q.strip():
        keyword = q.strip()

        query = query.filter(
            or_(
                Restaurant.name.ilike(f"%{keyword}%"),
                Restaurant.description.ilike(f"%{keyword}%"),
            )
        )

    # Search by partial address
    if address.strip():
        location = address.strip()

        query = query.filter(
            Restaurant.address.ilike(f"%{location}%")
        )

    # Sort restaurant names alphabetically
    return query.order_by(Restaurant.name.asc()).all()
