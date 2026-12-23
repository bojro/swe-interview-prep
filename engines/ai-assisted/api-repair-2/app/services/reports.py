from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import StockLevel


def low_stock(db: Session) -> list[dict]:
    """Every stock level whose available quantity is at or below its product's reorder threshold."""
    levels = db.scalars(select(StockLevel).order_by(StockLevel.id)).all()
    rows = []
    for level in levels:
        if level.available <= level.product.reorder_threshold:
            rows.append(
                {
                    "warehouse_code": level.warehouse.code,
                    "sku": level.product.sku,
                    "product_name": level.product.name,
                    "available": level.available,
                    "reorder_threshold": level.product.reorder_threshold,
                }
            )
    return rows
