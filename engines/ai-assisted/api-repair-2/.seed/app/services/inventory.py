from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Product, Reservation, StockLevel, Warehouse
from app.services.errors import DuplicateCode, InsufficientStock, NotFound, ReservationClosed


def create_warehouse(db: Session, code: str, name: str) -> Warehouse:
    existing = db.scalar(select(Warehouse).where(Warehouse.code == code))
    if existing is not None:
        raise DuplicateCode(f"warehouse code {code!r} already exists")
    warehouse = Warehouse(code=code, name=name)
    db.add(warehouse)
    db.commit()
    db.refresh(warehouse)
    return warehouse


def create_product(db: Session, sku: str, name: str, reorder_threshold: int) -> Product:
    existing = db.scalar(select(Product).where(Product.sku == sku))
    if existing is not None:
        raise DuplicateCode(f"sku {sku!r} already exists")
    product = Product(sku=sku, name=name, reorder_threshold=reorder_threshold)
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


def get_warehouse(db: Session, warehouse_id: int) -> Warehouse:
    warehouse = db.get(Warehouse, warehouse_id)
    if warehouse is None:
        raise NotFound(f"warehouse {warehouse_id} not found")
    return warehouse


def get_product_by_sku(db: Session, sku: str) -> Product:
    product = db.scalar(select(Product).where(Product.sku == sku))
    if product is None:
        raise NotFound(f"sku {sku!r} not found")
    return product


def get_level(db: Session, warehouse_id: int, sku: str) -> StockLevel:
    level = db.scalar(
        select(StockLevel)
        .join(Product)
        .where(StockLevel.warehouse_id == warehouse_id, Product.sku == sku)
    )
    if level is None:
        raise NotFound(f"no stock record for {sku!r} in warehouse {warehouse_id}")
    return level


def list_levels(db: Session, warehouse_id: int) -> list[StockLevel]:
    warehouse = get_warehouse(db, warehouse_id)
    return list(
        db.scalars(
            select(StockLevel)
            .where(StockLevel.warehouse_id == warehouse.id)
            .order_by(StockLevel.id)
        )
    )


def set_on_hand(db: Session, warehouse_id: int, sku: str, on_hand: int) -> StockLevel:
    warehouse = get_warehouse(db, warehouse_id)
    product = get_product_by_sku(db, sku)
    level = db.scalar(
        select(StockLevel).where(
            StockLevel.warehouse_id == warehouse.id,
            StockLevel.product_id == product.id,
        )
    )
    if level is None:
        level = StockLevel(warehouse_id=warehouse.id, product_id=product.id, reserved=0)
        db.add(level)
    level.on_hand = on_hand
    db.commit()
    db.refresh(level)
    return level


def reserve(db: Session, warehouse_id: int, sku: str, quantity: int) -> Reservation:
    level = get_level(db, warehouse_id, sku)
    if quantity >= level.available:
        raise InsufficientStock(
            f"only {level.available} of {sku!r} available in warehouse {warehouse_id}"
        )
    level.reserved += quantity
    reservation = Reservation(stock_level_id=level.id, quantity=quantity, status="active")
    db.add(reservation)
    db.commit()
    db.refresh(reservation)
    return reservation


def release(db: Session, reservation_id: int) -> Reservation:
    reservation = db.get(Reservation, reservation_id)
    if reservation is None:
        raise NotFound(f"reservation {reservation_id} not found")
    if reservation.status != "active":
        raise ReservationClosed(f"reservation {reservation_id} is already {reservation.status}")
    reservation.level.reserved -= reservation.quantity
    reservation.status = "released"
    return reservation


def deduct(db: Session, warehouse_id: int, sku: str, quantity: int) -> StockLevel:
    """Take units out of on_hand. Does not commit; the caller owns the transaction."""
    level = get_level(db, warehouse_id, sku)
    if quantity > level.available:
        raise InsufficientStock(
            f"only {level.available} of {sku!r} available in warehouse {warehouse_id}"
        )
    level.on_hand -= quantity
    return level
