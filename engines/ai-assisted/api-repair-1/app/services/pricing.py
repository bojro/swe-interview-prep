"""Plan pricing and coupon discounts. All money is in integer cents."""

from app.models import Coupon, Subscription


def discount_for(coupon: Coupon | None, subtotal_cents: int) -> int:
    """Cents taken off a subtotal by a coupon. Never more than the subtotal."""
    if coupon is None:
        return 0
    if coupon.kind == "percent":
        return subtotal_cents * coupon.amount // 100
    return min(coupon.amount, subtotal_cents)


def preview(subscription: Subscription) -> dict:
    """What the next invoice for this subscription would look like."""
    subtotal = subscription.plan.price_cents
    discount = discount_for(subscription.coupon, subtotal)
    total = max(subtotal - discount, 0)
    return {
        "subscription_id": subscription.id,
        "plan_code": subscription.plan.code,
        "coupon_code": subscription.coupon.code if subscription.coupon else None,
        "subtotal_cents": subtotal,
        "discount_cents": discount,
        "total_cents": total,
    }
