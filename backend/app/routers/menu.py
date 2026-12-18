from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.menu_item import MenuItem
from app.core.dependencies import require_role
from app.models.restaurant import Restaurant
from app.models.user import User
from app.schemas.menu_item import MenuItemCreate, MenuItemResponse
router = APIRouter(prefix="/menu", tags=["Menu"])


@router.get("", response_model=list[MenuItemResponse])
@router.get("/", response_model=list[MenuItemResponse], include_in_schema=False)
def list_menu_items(restaurant_id: int | None = None, db: Session = Depends(get_db)):
    query = db.query(MenuItem).filter(MenuItem.is_available == True)
    if restaurant_id is not None:
        query = query.filter(MenuItem.restaurant_id == restaurant_id)
    return query.all() 

@router.post("", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
def create_menu_item(
    data: MenuItemCreate,
    user: User = Depends(require_role("owner", "admin")),
    db: Session = Depends(get_db),
):
    restaurant = db.query(Restaurant).filter(Restaurant.id == data.restaurant_id).first()
    if restaurant is None:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    if user.role != "admin" and restaurant.owner_id != user.id:
        raise HTTPException(status_code=403, detail="You do not own this restaurant")

    item = MenuItem(**data.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item
