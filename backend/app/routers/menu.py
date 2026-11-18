
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.menu_item import MenuItem
from app.schemas.menu_item import MenuItemResponse

router = APIRouter(prefix="/menu", tags=["Menu"])


@router.get("", response_model=list[MenuItemResponse])
def list_menu_items(restaurant_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(MenuItem).filter(MenuItem.is_available == True)
    if restaurant_id is not None:
        query = query.filter(MenuItem.restaurant_id == restaurant_id)
    return query.all()