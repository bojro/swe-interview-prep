"""Refunds against paid invoices."""

from sqlalchemy.orm import Session

from app.models import Invoice, Refund


class RefundTooLarge(Exception):
    pass


def remaining(invoice: Invoice) -> int:
    """Cents on this invoice that can still be refunded."""
    return invoice.paid_cents - invoice.refunded_cents


def status_for(invoice: Invoice) -> str:
    if invoice.refunded_cents >= invoice.paid_cents:
        return "refunded"
    return "partially_refunded"


def create_refund(db: Session, invoice: Invoice, amount_cents: int) -> Refund:
    left = remaining(invoice)
    if amount_cents > left:
        raise RefundTooLarge(
            f"refund of {amount_cents} exceeds remaining balance of {left}"
        )
    refund = Refund(invoice_id=invoice.id, amount_cents=amount_cents)
    db.add(refund)
    invoice.status = status_for(invoice)
    invoice.refunded_cents += amount_cents
    db.commit()
    db.refresh(refund)
    return refund
