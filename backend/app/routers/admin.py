from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import require_role
from app.database import get_db
from app.models.address import Address
from app.models.cart_item import CartItem
from app.models.menu_item import MenuItem
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.owner_application import OwnerApplication
from app.models.payment import Payment
from app.models.profile import UserProfile
from app.models.restaurant import Restaurant
from app.models.user import User
from app.schemas.admin import (
    AdminMenuItemResponse,
    AdminMenuItemUpdate,
    AdminOrderItemResponse,
    AdminOrderResponse,
    AdminOrderStatusUpdate,
    AdminPaymentSummary,
    AdminRestaurantCreate,
    AdminRestaurantResponse,
    AdminRestaurantUpdate,
    AdminStatsResponse,
    AdminUserResponse,
    AdminUserUpdate,
)

router = APIRouter()


def _serialize_restaurant(db: Session, restaurant: Restaurant) -> AdminRestaurantResponse:
    menu_count = (
        db.query(func.count(MenuItem.id))
        .filter(MenuItem.restaurant_id == restaurant.id)
        .scalar()
        or 0
    )
    orders_count = (
        db.query(func.count(Order.id))
        .filter(Order.restaurant_id == restaurant.id)
        .scalar()
        or 0
    )
    return AdminRestaurantResponse(
        id=restaurant.id,
        owner_id=restaurant.owner_id,
        owner_name=restaurant.owner.name if restaurant.owner else None,
        owner_email=restaurant.owner.email if restaurant.owner else None,
        name=restaurant.name,
        description=restaurant.description,
        address=restaurant.address,
        phone=restaurant.phone,
        image_url=restaurant.image_url,
        is_active=bool(restaurant.is_active),
        created_at=restaurant.created_at,
        menu_count=menu_count,
        orders_count=orders_count,
    )


def _serialize_order(order: Order) -> AdminOrderResponse:
    items = [
        AdminOrderItemResponse(
            id=item.id,
            menu_item_id=item.menu_item_id,
            menu_item_name=item.menu_item.name if item.menu_item else f"Item #{item.menu_item_id}",
            quantity=item.quantity,
            price=item.price,
        )
        for item in (order.items or [])
    ]
    payment = (
        AdminPaymentSummary(
            id=order.payment.id,
            amount=order.payment.amount,
            method=order.payment.method,
            status=order.payment.status,
            paid_at=order.payment.paid_at,
        )
        if order.payment
        else None
    )
    return AdminOrderResponse(
        id=order.id,
        user_id=order.user_id,
        customer_name=order.user.name if order.user else None,
        customer_email=order.user.email if order.user else None,
        restaurant_id=order.restaurant_id,
        restaurant_name=order.restaurant.name if order.restaurant else None,
        delivery_address=order.delivery_address,
        status=order.status,
        total=order.total,
        created_at=order.created_at,
        items=items,
        payment=payment,
    )


def _delete_orders_by_ids(db: Session, order_ids: list[int]) -> None:
    if not order_ids:
        return
    db.query(Payment).filter(Payment.order_id.in_(order_ids)).delete(synchronize_session=False)
    db.query(OrderItem).filter(OrderItem.order_id.in_(order_ids)).delete(synchronize_session=False)
    db.query(Order).filter(Order.id.in_(order_ids)).delete(synchronize_session=False)


def _delete_restaurant_with_dependents(db: Session, restaurant_id: int) -> None:
    order_ids = [
        row[0]
        for row in db.query(Order.id).filter(Order.restaurant_id == restaurant_id).all()
    ]
    _delete_orders_by_ids(db, order_ids)

    menu_item_ids = [
        row[0]
        for row in db.query(MenuItem.id).filter(MenuItem.restaurant_id == restaurant_id).all()
    ]
    if menu_item_ids:
        db.query(OrderItem).filter(OrderItem.menu_item_id.in_(menu_item_ids)).delete(
            synchronize_session=False
        )
        db.query(CartItem).filter(CartItem.menu_item_id.in_(menu_item_ids)).delete(
            synchronize_session=False
        )
        db.query(MenuItem).filter(MenuItem.id.in_(menu_item_ids)).delete(
            synchronize_session=False
        )

    db.query(Restaurant).filter(Restaurant.id == restaurant_id).delete(
        synchronize_session=False
    )


# ---------- Platform Overview Stats ----------


@router.get("/stats", response_model=AdminStatsResponse)
def get_admin_stats(
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    total_users = db.query(func.count(User.id)).scalar() or 0
    customers_count = db.query(func.count(User.id)).filter(User.role == "customer").scalar() or 0
    owners_count = db.query(func.count(User.id)).filter(User.role == "owner").scalar() or 0
    admins_count = db.query(func.count(User.id)).filter(User.role == "admin").scalar() or 0

    total_restaurants = db.query(func.count(Restaurant.id)).scalar() or 0
    active_restaurants = (
        db.query(func.count(Restaurant.id)).filter(Restaurant.is_active.is_(True)).scalar() or 0
    )
    inactive_restaurants = total_restaurants - active_restaurants

    total_orders = db.query(func.count(Order.id)).scalar() or 0
    pending_orders = db.query(func.count(Order.id)).filter(Order.status == "pending").scalar() or 0
    delivered_orders = (
        db.query(func.count(Order.id)).filter(Order.status == "delivered").scalar() or 0
    )
    cancelled_orders = (
        db.query(func.count(Order.id)).filter(Order.status == "cancelled").scalar() or 0
    )

    total_revenue = (
        db.query(func.coalesce(func.sum(Order.total), 0))
        .filter(Order.status != "cancelled")
        .scalar()
    )

    pending_applications = (
        db.query(func.count(OwnerApplication.id))
        .filter(OwnerApplication.status == "pending")
        .scalar()
        or 0
    )

    return AdminStatsResponse(
        total_users=total_users,
        customers_count=customers_count,
        owners_count=owners_count,
        admins_count=admins_count,
        total_restaurants=total_restaurants,
        active_restaurants=active_restaurants,
        inactive_restaurants=inactive_restaurants,
        total_orders=total_orders,
        pending_orders=pending_orders,
        delivered_orders=delivered_orders,
        cancelled_orders=cancelled_orders,
        total_revenue=Decimal(str(total_revenue or 0)),
        pending_applications=pending_applications,
    )


# ---------- Users CRUD ----------


@router.get("/users", response_model=list[AdminUserResponse])
def list_users(
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    users = db.query(User).order_by(User.created_at.desc(), User.id.desc()).all()
    rest_counts = dict(
        db.query(Restaurant.owner_id, func.count(Restaurant.id))
        .group_by(Restaurant.owner_id)
        .all()
    )
    order_counts = dict(
        db.query(Order.user_id, func.count(Order.id))
        .group_by(Order.user_id)
        .all()
    )

    return [
        AdminUserResponse(
            id=u.id,
            name=u.name,
            email=u.email,
            role=u.role,
            created_at=u.created_at,
            restaurants_count=rest_counts.get(u.id, 0),
            orders_count=order_counts.get(u.id, 0),
        )
        for u in users
    ]


@router.put("/users/{user_id}", response_model=AdminUserResponse)
def update_user(
    user_id: int,
    data: AdminUserUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found.")

    if target.id == admin.id and data.role is not None and data.role != "admin":
        raise HTTPException(
            status_code=400,
            detail="You cannot change your own admin role.",
        )

    if data.email is not None:
        normalized_email = data.email.strip().lower()
        existing = (
            db.query(User)
            .filter(func.lower(User.email) == normalized_email, User.id != target.id)
            .first()
        )
        if existing:
            raise HTTPException(status_code=400, detail="Email is already registered.")
        target.email = normalized_email

    if data.name is not None:
        target.name = data.name.strip()

    if data.role is not None:
        target.role = data.role

    db.commit()
    db.refresh(target)

    restaurants_count = (
        db.query(func.count(Restaurant.id))
        .filter(Restaurant.owner_id == target.id)
        .scalar()
        or 0
    )
    orders_count = (
        db.query(func.count(Order.id))
        .filter(Order.user_id == target.id)
        .scalar()
        or 0
    )

    return AdminUserResponse(
        id=target.id,
        name=target.name,
        email=target.email,
        role=target.role,
        created_at=target.created_at,
        restaurants_count=restaurants_count,
        orders_count=orders_count,
    )


@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    if user_id == admin.id:
        raise HTTPException(
            status_code=400,
            detail="You cannot delete your own admin account.",
        )

    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found.")

    try:
        owned_restaurant_ids = [
            row[0]
            for row in db.query(Restaurant.id).filter(Restaurant.owner_id == target.id).all()
        ]
        for rest_id in owned_restaurant_ids:
            _delete_restaurant_with_dependents(db, rest_id)

        user_order_ids = [
            row[0]
            for row in db.query(Order.id).filter(Order.user_id == target.id).all()
        ]
        _delete_orders_by_ids(db, user_order_ids)

        db.query(OwnerApplication).filter(OwnerApplication.user_id == target.id).delete(
            synchronize_session=False
        )
        db.query(Address).filter(Address.user_id == target.id).delete(
            synchronize_session=False
        )
        db.query(CartItem).filter(CartItem.user_id == target.id).delete(
            synchronize_session=False
        )
        db.query(UserProfile).filter(UserProfile.user_id == target.id).delete(
            synchronize_session=False
        )
        db.query(User).filter(User.id == target.id).delete(synchronize_session=False)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return {"message": "User deleted successfully."}


# ---------- Restaurants CRUD & Menu Moderation ----------


@router.get("/restaurants", response_model=list[AdminRestaurantResponse])
def list_all_restaurants(
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    restaurants = (
        db.query(Restaurant)
        .options(joinedload(Restaurant.owner))
        .order_by(Restaurant.created_at.desc(), Restaurant.id.desc())
        .all()
    )
    return [_serialize_restaurant(db, r) for r in restaurants]


@router.post(
    "/restaurants",
    response_model=AdminRestaurantResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_admin_restaurant(
    data: AdminRestaurantCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    owner_id = data.owner_id if data.owner_id is not None else admin.id
    owner = db.query(User).filter(User.id == owner_id).first()
    if not owner:
        raise HTTPException(status_code=404, detail="Selected owner not found.")

    restaurant = Restaurant(
        owner_id=owner.id,
        name=data.name,
        description=data.description,
        address=data.address,
        phone=data.phone,
        image_url=data.image_url or None,
        is_active=data.is_active,
    )
    db.add(restaurant)
    db.commit()
    db.refresh(restaurant)

    restaurant = (
        db.query(Restaurant)
        .options(joinedload(Restaurant.owner))
        .filter(Restaurant.id == restaurant.id)
        .first()
    )
    return _serialize_restaurant(db, restaurant)


@router.put("/restaurants/{restaurant_id}", response_model=AdminRestaurantResponse)
def update_admin_restaurant(
    restaurant_id: int,
    data: AdminRestaurantUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    restaurant = (
        db.query(Restaurant)
        .options(joinedload(Restaurant.owner))
        .filter(Restaurant.id == restaurant_id)
        .first()
    )
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found.")

    updates = data.model_dump(exclude_unset=True)
    if "owner_id" in updates and updates["owner_id"] is not None:
        owner = db.query(User).filter(User.id == updates["owner_id"]).first()
        if not owner:
            raise HTTPException(status_code=404, detail="Selected owner not found.")

    for field, value in updates.items():
        setattr(restaurant, field, value)

    db.commit()
    db.refresh(restaurant)

    restaurant = (
        db.query(Restaurant)
        .options(joinedload(Restaurant.owner))
        .filter(Restaurant.id == restaurant.id)
        .first()
    )
    return _serialize_restaurant(db, restaurant)


@router.delete("/restaurants/{restaurant_id}")
def delete_admin_restaurant(
    restaurant_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found.")

    try:
        _delete_restaurant_with_dependents(db, restaurant_id)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return {"message": "Restaurant deleted successfully."}


@router.get(
    "/restaurants/{restaurant_id}/menu",
    response_model=list[AdminMenuItemResponse],
)
def get_admin_restaurant_menu(
    restaurant_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found.")

    return (
        db.query(MenuItem)
        .filter(MenuItem.restaurant_id == restaurant_id)
        .order_by(MenuItem.id.asc())
        .all()
    )


@router.put("/menu/{item_id}", response_model=AdminMenuItemResponse)
def update_admin_menu_item(
    item_id: int,
    data: AdminMenuItemUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found.")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)
    return item


@router.delete("/menu/{item_id}")
def delete_admin_menu_item(
    item_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found.")

    try:
        db.query(OrderItem).filter(OrderItem.menu_item_id == item_id).delete(
            synchronize_session=False
        )
        db.query(CartItem).filter(CartItem.menu_item_id == item_id).delete(
            synchronize_session=False
        )
        db.query(MenuItem).filter(MenuItem.id == item_id).delete(
            synchronize_session=False
        )
        db.commit()
    except Exception:
        db.rollback()
        raise

    return {"message": "Menu item deleted successfully."}


# ---------- Orders Oversight & CRUD ----------


@router.get("/orders", response_model=list[AdminOrderResponse])
def list_all_orders(
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    orders = (
        db.query(Order)
        .options(
            joinedload(Order.user),
            joinedload(Order.restaurant),
            joinedload(Order.payment),
            joinedload(Order.items).joinedload(OrderItem.menu_item),
        )
        .order_by(Order.created_at.desc(), Order.id.desc())
        .all()
    )
    return [_serialize_order(o) for o in orders]


@router.put("/orders/{order_id}/status", response_model=AdminOrderResponse)
def update_admin_order_status(
    order_id: int,
    data: AdminOrderStatusUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    order = (
        db.query(Order)
        .options(
            joinedload(Order.user),
            joinedload(Order.restaurant),
            joinedload(Order.payment),
            joinedload(Order.items).joinedload(OrderItem.menu_item),
        )
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")

    order.status = data.status
    db.commit()
    db.refresh(order)
    return _serialize_order(order)


@router.delete("/orders/{order_id}")
def delete_admin_order(
    order_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")

    try:
        _delete_orders_by_ids(db, [order_id])
        db.commit()
    except Exception:
        db.rollback()
        raise

    return {"message": "Order deleted successfully."}
