
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import get_current_user
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.menu_item import MenuItem
from app.models.restaurant import Restaurant
from app.models.user import User
from app.schemas.order import OrderCreate, OrderResponse

router = APIRouter()


@router.post("/", response_model=OrderResponse, status_code=201)
@router.post("", response_model=OrderResponse, status_code=201, include_in_schema=False)
def create_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 1. Check restaurant
    restaurant = db.query(Restaurant).filter(
        Restaurant.id == order_data.restaurant_id,
        Restaurant.is_active.is_(True)
    ).first()

    if not restaurant:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found or inactive"
        )

    # 2. Check food items and calculate total
    order_items = []
    total = Decimal("0.00")

    for item in order_data.items:
        menu_item = db.query(MenuItem).filter(
            MenuItem.id == item.menu_item_id,
            MenuItem.restaurant_id == order_data.restaurant_id,
            MenuItem.is_available.is_(True)
        ).first()

        if not menu_item:
            raise HTTPException(
                status_code=404,
                detail=f"Food item {item.menu_item_id} not found or unavailable"
            )

        item_total = menu_item.price * item.quantity
        total += item_total

        order_items.append(
            OrderItem(
                menu_item_id=menu_item.id,
                quantity=item.quantity,
                price=menu_item.price
            )
        )

    # 3. Create main order
    new_order = Order(
        user_id=current_user.id,
        restaurant_id=order_data.restaurant_id,
        delivery_address=order_data.delivery_address,
        total=total,
        status="pending"
    )

    db.add(new_order)
    db.flush()

    # 4. Save food items
    for order_item in order_items:
        order_item.order_id = new_order.id
        db.add(order_item)

    # 5. Save everything
    db.commit()

    # 6. Refresh order
    db.refresh(new_order)

    # 7. Return order
    return new_order

@router.get("/", response_model=list[OrderResponse])
@router.get("", response_model=list[OrderResponse], include_in_schema=False)
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    orders = (
        db.query(Order)
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )

    return orders
@router.get("/{order_id}", response_model=OrderResponse)
def get_order_details(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    order = (
        db.query(Order)
        .filter(
            Order.id == order_id,
            Order.user_id == current_user.id
        )
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return order