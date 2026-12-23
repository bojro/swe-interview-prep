from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import CarrierEvent, Shipment
from app.schemas import CarrierEventIn
from app.services import shipments
from app.services.errors import NotFound, UnknownEvent

# carrier event name -> shipment status it implies
EVENT_STATUS = {
    "picked_up": "in_transit",
    "delivered": "delivered",
    "lost": "lost",
}


def apply_carrier_event(db: Session, payload: CarrierEventIn) -> tuple[Shipment, bool]:
    """Apply one carrier event. Returns (shipment, duplicate)."""
    shipment = db.scalar(
        select(Shipment).where(Shipment.tracking_number == payload.tracking_number)
    )
    if shipment is None:
        raise NotFound(f"no shipment with tracking number {payload.tracking_number!r}")

    new_status = EVENT_STATUS.get(payload.event)
    if new_status is None:
        raise UnknownEvent(f"unknown carrier event {payload.event!r}")

    shipments.transition(shipment, new_status)
    db.add(CarrierEvent(event_id=payload.event_id, shipment_id=shipment.id, event=payload.event))
    db.commit()
    db.refresh(shipment)
    return shipment, False
