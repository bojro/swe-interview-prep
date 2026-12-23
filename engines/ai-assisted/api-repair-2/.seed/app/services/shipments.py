import logging

from sqlalchemy.orm import Session

from app.models import Shipment, ShipmentItem
from app.schemas import ShipmentCreate
from app.services import inventory
from app.services.errors import InsufficientStock, InvalidTransition, NotFound

log = logging.getLogger(__name__)

# status -> statuses it may move to
TRANSITIONS = {
    "pending": {"packed", "cancelled"},
    "packed": {"in_transit", "cancelled"},
    "in_transit": {"delivered", "lost"},
    "delivered": set(),
    "lost": set(),
    "cancelled": set(),
}


def get_shipment(db: Session, shipment_id: int) -> Shipment:
    shipment = db.get(Shipment, shipment_id)
    if shipment is None:
        raise NotFound(f"shipment {shipment_id} not found")
    return shipment


def create_shipment(db: Session, payload: ShipmentCreate) -> Shipment:
    warehouse = inventory.get_warehouse(db, payload.warehouse_id)
    shipment = Shipment(warehouse_id=warehouse.id, carrier=payload.carrier, status="pending")
    db.add(shipment)
    for item in payload.items:
        product = inventory.get_product_by_sku(db, item.sku)
        try:
            inventory.deduct(db, warehouse.id, item.sku, item.quantity)
        except InsufficientStock as exc:
            log.warning("shipment from %s short on %s: %s", warehouse.code, item.sku, exc)
        shipment.items.append(ShipmentItem(product_id=product.id, quantity=item.quantity))
    db.flush()
    shipment.tracking_number = f"TRK{shipment.id:08d}"
    db.commit()
    db.refresh(shipment)
    return shipment


def transition(shipment: Shipment, new_status: str) -> None:
    allowed = TRANSITIONS.get(shipment.status, set())
    if new_status not in allowed:
        raise InvalidTransition(
            f"shipment {shipment.id} cannot move from {shipment.status} to {new_status}"
        )
    shipment.status = new_status


def set_status(db: Session, shipment_id: int, new_status: str) -> Shipment:
    shipment = get_shipment(db, shipment_id)
    transition(shipment, new_status)
    db.commit()
    db.refresh(shipment)
    return shipment
