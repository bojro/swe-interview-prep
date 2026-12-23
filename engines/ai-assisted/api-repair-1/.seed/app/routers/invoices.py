from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Invoice
from app.schemas import InvoiceOut, RefundIn, RefundOut
from app.services import refunds

router = APIRouter(prefix="/invoices", tags=["invoices"])


def load_invoice(db: Session, invoice_id: int) -> Invoice:
    invoice = db.get(Invoice, invoice_id)
    if invoice is None:
        raise HTTPException(status_code=404, detail="invoice not found")
    return invoice


@router.get("/{invoice_id}", response_model=InvoiceOut)
def get_invoice(invoice_id: int, db: Session = Depends(get_db)):
    return load_invoice(db, invoice_id)


@router.post("/{invoice_id}/refunds", status_code=201, response_model=RefundOut)
def refund_invoice(invoice_id: int, body: RefundIn, db: Session = Depends(get_db)):
    invoice = load_invoice(db, invoice_id)
    try:
        refund = refunds.create_refund(db, invoice, body.amount_cents)
    except refunds.RefundTooLarge as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return RefundOut(
        id=refund.id,
        invoice_id=invoice.id,
        amount_cents=refund.amount_cents,
        invoice_status=invoice.status,
        created_at=refund.created_at,
    )
