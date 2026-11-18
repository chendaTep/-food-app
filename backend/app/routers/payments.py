
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import get_current_user
from app.models.payment import Payment
from app.models.order import Order
from app.models.user import User
from app.schemas.payment import PaymentResponse

router = APIRouter()


@router.post("/{order_id}", response_model=PaymentResponse)
def make_payment(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 1. Find the customer's order
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == current_user.id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    # 2. Check payment status
    if order.status == "paid":
        raise HTTPException(
            status_code=400,
            detail="This order is already paid"
        )

    # 3. Check existing payment
    existing_payment = db.query(Payment).filter(
        Payment.order_id == order.id
    ).first()

    if existing_payment:
        raise HTTPException(
            status_code=400,
            detail="Payment already exists"
        )

    # 4. Create mock payment
    new_payment = Payment(
        order_id=order.id,
        amount=order.total,
        method="mock",
        status="paid"
    )

    # 5. Update order status
    order.status = "paid"

    # 6. Save to database
    db.add(new_payment)
    db.commit()
    db.refresh(new_payment)

    return new_payment
