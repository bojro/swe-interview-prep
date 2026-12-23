from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas import LowStockRow
from app.services import reports

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/low-stock", response_model=list[LowStockRow])
def low_stock(db: Session = Depends(get_db)):
    return reports.low_stock(db)
