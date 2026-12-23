from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas import ProductCreate, ProductOut
from app.services import inventory

router = APIRouter(prefix="/products", tags=["products"])


@router.post("", response_model=ProductOut)
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    return inventory.create_product(db, payload.sku, payload.name, payload.reorder_threshold)
