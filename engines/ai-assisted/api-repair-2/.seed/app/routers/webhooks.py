from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas import CarrierEventAck, CarrierEventIn
from app.services import webhooks

router = APIRouter(prefix="/webhooks", tags=["webhooks"])


@router.post("/carrier", response_model=CarrierEventAck)
def receive_carrier_event(payload: CarrierEventIn, db: Session = Depends(get_db)):
    shipment, duplicate = webhooks.apply_carrier_event(db, payload)
    return CarrierEventAck(shipment_id=shipment.id, status=shipment.status, duplicate=duplicate)
