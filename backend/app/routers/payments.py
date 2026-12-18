from fastapi import APIRouter, Body, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import get_current_user
from app.models.payment import Payment
from app.models.order import Order
from app.models.user import User
from app.schemas.payment import PaymentCreate, PaymentResponse

router = APIRouter()


@router.post("/{order_id}", response_model=PaymentResponse)
def make_payment(
    order_id: int,
    data: PaymentCreate | None = Body(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id,
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found",
        )

    existing_payment = db.query(Payment).filter(
        Payment.order_id == order.id
    ).first()

    if existing_payment and existing_payment.status == "paid":
        return existing_payment

    if order.status not in ("pending", "preparing", "on_the_way"):
        raise HTTPException(
            status_code=400,
            detail="This order can no longer be paid",
        )

    method = data.method if data else "mock"

    new_payment = Payment(
        order_id=order.id,
        amount=order.total,
        method=method,
        status="paid",
    )

    db.add(new_payment)
    db.commit()
    db.refresh(new_payment)

    return new_payment
