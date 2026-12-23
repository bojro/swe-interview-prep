from datetime import timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Coupon
from app.schemas import CouponIn, CouponOut
from app.services import coupons

router = APIRouter(prefix="/coupons", tags=["coupons"])


@router.post("", status_code=201, response_model=CouponOut)
def create_coupon(body: CouponIn, db: Session = Depends(get_db)):
    code = body.code.strip().upper()
    if db.scalar(select(Coupon).where(Coupon.code == code)) is not None:
        raise HTTPException(status_code=409, detail=f"coupon {code!r} already exists")

    expires_at = body.expires_at
    if expires_at is not None and expires_at.tzinfo is not None:
        expires_at = expires_at.astimezone(timezone.utc).replace(tzinfo=None)

    coupon = Coupon(
        code=code,
        kind=body.kind,
        amount=body.amount,
        expires_at=expires_at,
        single_use=body.single_use,
    )
    db.add(coupon)
    db.commit()
    db.refresh(coupon)
    return coupon


@router.get("/{code}", response_model=CouponOut)
def get_coupon(code: str, db: Session = Depends(get_db)):
    coupon = coupons.find_by_code(db, code)
    if coupon is None:
        raise HTTPException(status_code=404, detail="coupon not found")
    return coupon
