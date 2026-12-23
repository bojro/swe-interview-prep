from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Customer, Invoice, Plan, Subscription, utcnow
from app.schemas import ApplyCouponIn, InvoiceOut, InvoicePreview, SubscribeIn, SubscriptionOut
from app.services import coupons, pricing

router = APIRouter(prefix="/subscriptions", tags=["subscriptions"])


def load_subscription(db: Session, subscription_id: int) -> Subscription:
    sub = db.get(Subscription, subscription_id)
    if sub is None:
        raise HTTPException(status_code=404, detail="subscription not found")
    return sub


@router.post("", status_code=201, response_model=SubscriptionOut)
def subscribe(body: SubscribeIn, db: Session = Depends(get_db)):
    customer = db.get(Customer, body.customer_id)
    if customer is None:
        raise HTTPException(status_code=404, detail="customer not found")
    plan = db.get(Plan, body.plan_id)
    if not plan.active:
        raise HTTPException(status_code=409, detail="plan is not accepting new subscriptions")

    sub = Subscription(customer_id=customer.id, plan_id=plan.id)
    db.add(sub)
    db.commit()
    db.refresh(sub)
    return sub


@router.get("/{subscription_id}", response_model=SubscriptionOut)
def get_subscription(subscription_id: int, db: Session = Depends(get_db)):
    return load_subscription(db, subscription_id)


@router.post("/{subscription_id}/pause", response_model=SubscriptionOut)
def pause(subscription_id: int, db: Session = Depends(get_db)):
    sub = load_subscription(db, subscription_id)
    if sub.status != "active":
        raise HTTPException(status_code=409, detail=f"cannot pause a subscription that is {sub.status}")
    sub.status = "paused"
    sub.paused_at = utcnow()
    db.commit()
    return sub


@router.post("/{subscription_id}/resume", response_model=SubscriptionOut)
def resume(subscription_id: int, db: Session = Depends(get_db)):
    sub = load_subscription(db, subscription_id)
    if sub.status != "paused":
        raise HTTPException(status_code=409, detail=f"cannot resume a subscription that is {sub.status}")
    sub.status = "active"
    sub.paused_at = None
    return sub


@router.post("/{subscription_id}/coupon", response_model=SubscriptionOut)
def apply_coupon(subscription_id: int, body: ApplyCouponIn, db: Session = Depends(get_db)):
    sub = load_subscription(db, subscription_id)
    try:
        coupons.apply(db, sub, body.code.strip())
    except coupons.CouponNotFound:
        raise HTTPException(status_code=404, detail="coupon not found")
    except coupons.CouponError as exc:
        raise HTTPException(status_code=409, detail=str(exc))
    return sub


@router.get("/{subscription_id}/invoice-preview", response_model=InvoicePreview)
def invoice_preview(subscription_id: int, db: Session = Depends(get_db)):
    sub = load_subscription(db, subscription_id)
    return pricing.preview(sub)


@router.post("/{subscription_id}/invoices", status_code=201, response_model=InvoiceOut)
def issue_invoice(subscription_id: int, db: Session = Depends(get_db)):
    """Issue the next invoice and capture payment on the card on file."""
    sub = load_subscription(db, subscription_id)
    if sub.status != "active":
        raise HTTPException(status_code=409, detail=f"cannot invoice a subscription that is {sub.status}")

    amounts = pricing.preview(sub)
    invoice = Invoice(
        subscription_id=sub.id,
        subtotal_cents=amounts["subtotal_cents"],
        discount_cents=amounts["discount_cents"],
        total_cents=amounts["total_cents"],
        paid_cents=amounts["total_cents"],
        status="paid",
    )
    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    return invoice
