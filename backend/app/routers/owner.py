
"""
Owner endpoints: see orders for my restaurants, move them forward,
and manage my menu.

"Owner" = the user whose id is in restaurants.owner_id.
"""
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import get_current_user
from app.models.menu_item import MenuItem
from app.models.order import Order
from app.models.payment import Payment
from app.models.restaurant import Restaurant
from app.models.user import User
from app.schemas.order import OrderResponse

router = APIRouter()

# The owner moves an order forward one step at a time.
NEXT_STATUS = {
    "pending": "preparing",
    "preparing": "on_the_way",
    "on_the_way": "delivered",
}


class RestaurantOut(BaseModel):
    id: int
    name: str
    image_url: str | None = None

    model_config = ConfigDict(from_attributes=True)


class MenuItemIn(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    description: str | None = None
    price: Decimal = Field(gt=0)
    image_url: str | None = None
    is_available: bool = True


class MenuItemOut(MenuItemIn):
    id: int
    restaurant_id: int

    model_config = ConfigDict(from_attributes=True)


def get_owned_restaurant(
    db: Session,
    restaurant_id: int,
    user: User
) -> Restaurant:
    restaurant = (
        db.query(Restaurant)
        .filter(Restaurant.id == restaurant_id)
        .first()
    )

    if not restaurant:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found"
        )

    if restaurant.owner_id != user.id:
        raise HTTPException(
            status_code=403,
            detail="This is not your restaurant"
        )

    return restaurant


# ---------- restaurants ----------

@router.get("/restaurants", response_model=list[RestaurantOut])
def my_restaurants(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Restaurant)
        .filter(Restaurant.owner_id == current_user.id)
        .order_by(Restaurant.id)
        .all()
    )


# ---------- orders ----------

@router.get("/orders", response_model=list[OrderResponse])
def owner_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Order)
        .join(
            Restaurant,
            Order.restaurant_id == Restaurant.id
        )
        .filter(Restaurant.owner_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )


@router.post(
    "/orders/{order_id}/advance",
    response_model=OrderResponse
)
def advance_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    get_owned_restaurant(
        db,
        order.restaurant_id,
        current_user
    )

    # Payment must exist and be paid before delivery is confirmed.
    if order.status == "on_the_way":
        payment = (
            db.query(Payment)
            .filter(Payment.order_id == order.id)
            .first()
        )

        if not payment or payment.status != "paid":
            raise HTTPException(
                status_code=400,
                detail="Waiting for the customer to pay and confirm"
            )

    next_status = NEXT_STATUS.get(order.status)

    if not next_status:
        raise HTTPException(
            status_code=400,
            detail="You can't move this order any further"
        )

    order.status = next_status

    db.commit()
    db.refresh(order)

    return order


# ---------- menu ----------

@router.get(
    "/restaurants/{restaurant_id}/menu",
    response_model=list[MenuItemOut]
)
def owner_menu(
    restaurant_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_restaurant(
        db,
        restaurant_id,
        current_user
    )

    return (
        db.query(MenuItem)
        .filter(MenuItem.restaurant_id == restaurant_id)
        .order_by(MenuItem.id)
        .all()
    )


@router.post(
    "/restaurants/{restaurant_id}/menu",
    response_model=MenuItemOut,
    status_code=201
)
def add_menu_item(
    restaurant_id: int,
    data: MenuItemIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_restaurant(
        db,
        restaurant_id,
        current_user
    )

    item = MenuItem(
        restaurant_id=restaurant_id,
        **data.model_dump()
    )

    db.add(item)
    db.commit()
    db.refresh(item)

    return item


@router.put("/menu/{item_id}", response_model=MenuItemOut)
def update_menu_item(
    item_id: int,
    data: MenuItemIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    item = (
        db.query(MenuItem)
        .filter(MenuItem.id == item_id)
        .first()
    )

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Menu item not found"
        )

    get_owned_restaurant(
        db,
        item.restaurant_id,
        current_user
    )

    for field, value in data.model_dump().items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)

    return item
