from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class CustomerIn(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    name: str = Field(min_length=1, max_length=120)

    @field_validator("email")
    @classmethod
    def must_look_like_an_email(cls, value: str) -> str:
        if "@" not in value:
            raise ValueError("email must contain @")
        return value


class CustomerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    name: str


class PlanIn(BaseModel):
    code: str = Field(min_length=1, max_length=40)
    name: str = Field(min_length=1, max_length=120)
    price_cents: int = Field(ge=0)
    active: bool = True


class PlanOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    price_cents: int
    active: bool


class CouponIn(BaseModel):
    code: str = Field(min_length=1, max_length=40)
    kind: Literal["percent", "fixed"]
    amount: int = Field(gt=0)
    expires_at: datetime | None = None
    single_use: bool = False

    @field_validator("amount")
    @classmethod
    def percent_must_be_at_most_100(cls, value: int, info) -> int:
        if info.data.get("kind") == "percent" and value > 100:
            raise ValueError("percent coupons cannot exceed 100")
        return value


class CouponOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    kind: str
    amount: int
    expires_at: datetime | None
    single_use: bool
    times_redeemed: int


class SubscribeIn(BaseModel):
    customer_id: int
    plan_id: int


class SubscriptionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: int
    plan_id: int
    coupon_id: int | None
    status: str
    started_at: datetime
    paused_at: datetime | None


class SubscriptionListItem(BaseModel):
    id: int
    plan_code: str
    status: str
    coupon_id: int | None


class ApplyCouponIn(BaseModel):
    code: str = Field(min_length=1, max_length=40)


class InvoicePreview(BaseModel):
    subscription_id: int
    plan_code: str
    coupon_code: str | None
    subtotal_cents: int
    discount_cents: int
    total_cents: int


class InvoiceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    subscription_id: int
    subtotal_cents: int
    discount_cents: int
    total_cents: int
    paid_cents: int
    refunded_cents: int
    status: str
    issued_at: datetime


class RefundIn(BaseModel):
    amount_cents: int = Field(gt=0)


class RefundOut(BaseModel):
    id: int
    invoice_id: int
    amount_cents: int
    invoice_status: str
    created_at: datetime
