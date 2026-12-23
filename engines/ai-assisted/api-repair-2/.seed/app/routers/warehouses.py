from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas import StockLevelOut, StockSet, WarehouseCreate, WarehouseOut
from app.services import inventory

router = APIRouter(prefix="/warehouses", tags=["warehouses"])


@router.post("", response_model=WarehouseOut, status_code=201)
def create_warehouse(payload: WarehouseCreate, db: Session = Depends(get_db)):
    return inventory.create_warehouse(db, payload.code, payload.name)


@router.get("/{warehouse_id}/stock", response_model=list[StockLevelOut])
def list_stock(warehouse_id: int, db: Session = Depends(get_db)):
    return inventory.list_levels(db, warehouse_id)


@router.put("/{warehouse_id}/stock/{sku}", response_model=StockLevelOut)
def set_stock(warehouse_id: int, sku: str, payload: StockSet, db: Session = Depends(get_db)):
    return inventory.set_on_hand(db, warehouse_id, sku, payload.on_hand)
