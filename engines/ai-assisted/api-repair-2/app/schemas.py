from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class WarehouseCreate(BaseModel):
    code: str = Field(min_length=1, max_length=16)
    name: str = Field(min_length=1, max_length=120)


class WarehouseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str


class ProductCreate(BaseModel):
    sku: str = Field(min_length=1, max_length=32)
    name: str = Field(min_length=1, max_length=120)
    reorder_threshold: int = Field(default=5, ge=0)


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    sku: str
    name: str
    reorder_threshold: int


class StockSet(BaseModel):
    on_hand: int = Field(ge=0)


class StockLevelOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    sku: str
    on_hand: int
    reserved: int
    available: int


class ReservationCreate(BaseModel):
    warehouse_id: int
    sku: str
    quantity: int


class ReservationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    stock_level_id: int
    quantity: int
    status: str


class ShipmentItemIn(BaseModel):
    sku: str
    quantity: int = Field(gt=0)


class ShipmentCreate(BaseModel):
    warehouse_id: int
    carrier: str = Field(min_length=1, max_length=32)
    items: list[ShipmentItemIn] = Field(min_length=1)


class ShipmentItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    sku: str
    quantity: int


class CarrierEventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    event_id: str
    event: str


class ShipmentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    warehouse_id: int
    carrier: str
    tracking_number: str | None
    status: str
    items: list[ShipmentItemOut]
    events: list[CarrierEventOut]


class StatusUpdate(BaseModel):
    status: Literal["packed", "in_transit", "delivered", "lost", "cancelled"]


class CarrierEventIn(BaseModel):
    event_id: str = Field(min_length=1, max_length=64)
    tracking_number: str
    event: str


class CarrierEventAck(BaseModel):
    shipment_id: int
    status: str
    duplicate: bool


class LowStockRow(BaseModel):
    warehouse_code: str
    sku: str
    product_name: str
    available: int
    reorder_threshold: int
