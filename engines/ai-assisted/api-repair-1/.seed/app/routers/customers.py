from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.db import get_db
from app.models import Customer, Subscription
from app.schemas import CustomerIn, CustomerOut, SubscriptionListItem

router = APIRouter(prefix="/customers", tags=["customers"])


def load_customer(db: Session, customer_id: int) -> Customer:
    customer = db.get(Customer, customer_id)
    if customer is None:
        raise HTTPException(status_code=404, detail="customer not found")
    return customer


@router.post("", status_code=201, response_model=CustomerOut)
def create_customer(body: CustomerIn, db: Session = Depends(get_db)):
    customer = Customer(email=body.email.strip().lower(), name=body.name.strip())
    db.add(customer)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
    return customer


@router.get("/{customer_id}", response_model=CustomerOut)
def get_customer(customer_id: int, db: Session = Depends(get_db)):
    return load_customer(db, customer_id)


@router.get("/{customer_id}/subscriptions", response_model=list[SubscriptionListItem])
def list_subscriptions(customer_id: int, db: Session = Depends(get_db)):
    customer = load_customer(db, customer_id)
    stmt = (
        select(Subscription)
        .where(Subscription.customer_id == customer.id)
        .options(joinedload(Subscription.plan))
        .order_by(Subscription.id)
    )
    rows = db.scalars(stmt).all()
    return [
        SubscriptionListItem(
            id=sub.id,
            plan_code=sub.plan.code,
            status=sub.status,
            coupon_id=sub.coupon_id,
        )
        for sub in rows
    ]
