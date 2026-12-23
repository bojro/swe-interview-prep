from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas import ReservationCreate, ReservationOut
from app.services import inventory

router = APIRouter(prefix="/reservations", tags=["reservations"])


@router.post("", response_model=ReservationOut, status_code=201)
def create_reservation(payload: ReservationCreate, db: Session = Depends(get_db)):
    return inventory.reserve(db, payload.warehouse_id, payload.sku, payload.quantity)


@router.delete("/{reservation_id}", response_model=ReservationOut)
def release_reservation(reservation_id: int, db: Session = Depends(get_db)):
    return inventory.release(db, reservation_id)
