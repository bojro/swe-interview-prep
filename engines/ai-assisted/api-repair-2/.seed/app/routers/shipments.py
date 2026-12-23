from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas import ShipmentCreate, ShipmentOut, StatusUpdate
from app.services import shipments

router = APIRouter(prefix="/shipments", tags=["shipments"])


@router.post("", response_model=ShipmentOut, status_code=201)
def create_shipment(payload: ShipmentCreate, db: Session = Depends(get_db)):
    return shipments.create_shipment(db, payload)


@router.get("/{shipment_id}", response_model=ShipmentOut)
def get_shipment(shipment_id: int, db: Session = Depends(get_db)):
    return shipments.get_shipment(db, shipment_id)


@router.post("/{shipment_id}/status", response_model=ShipmentOut)
def update_status(shipment_id: int, payload: StatusUpdate, db: Session = Depends(get_db)):
    return shipments.set_status(db, shipment_id, payload.status)
