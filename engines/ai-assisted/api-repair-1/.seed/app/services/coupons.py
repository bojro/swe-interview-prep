"""Coupon lookup and redemption rules."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Coupon, Subscription, utcnow


class CouponError(Exception):
    pass


class CouponNotFound(CouponError):
    pass


class CouponExpired(CouponError):
    pass


class CouponExhausted(CouponError):
    pass


class CouponAlreadyApplied(CouponError):
    pass


def find_by_code(db: Session, code: str) -> Coupon | None:
    return db.scalar(select(Coupon).where(Coupon.code == code))


def apply(db: Session, subscription: Subscription, code: str) -> Coupon:
    """Attach a coupon to a subscription, enforcing expiry and single-use."""
    coupon = find_by_code(db, code)
    if coupon is None:
        raise CouponNotFound(f"no coupon with code {code!r}")
    if subscription.coupon_id is not None:
        raise CouponAlreadyApplied("subscription already has a coupon applied")
    if coupon.expires_at is not None and coupon.expires_at > utcnow():
        raise CouponExpired(f"coupon {coupon.code} has expired")
    if coupon.single_use and coupon.times_redeemed >= 1:
        raise CouponExhausted(f"coupon {coupon.code} has already been used")

    subscription.coupon_id = coupon.id
    coupon.times_redeemed += 1
    db.commit()
    return coupon
