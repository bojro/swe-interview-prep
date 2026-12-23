# api-repair-2: inventory and shipments service

The warehouse-side half of a small e-commerce platform. It tracks stock per warehouse, lets the
shop's front end reserve units ahead of checkout, turns reservations and orders into shipments, and listens
to carrier webhooks to move shipments through their lifecycle.

Stack: Python 3.11+, FastAPI, SQLAlchemy 2.x, SQLite, pytest.

## Running

```
./run.sh setup             # create .venv and install requirements (the other commands do this too)
./run.sh test              # whole suite
./run.sh test -k reserve   # a subset
./run.sh serve             # dev server on http://127.0.0.1:8003 (docs at /docs)
./run.sh reset             # WIPES your edits: restore the original app/ and tests/, drop app.db
```

The first `./run.sh` call creates `.venv/` and installs `requirements.txt`. The server uses a
file-backed `app.db` in the repo root; tests use a fresh temporary database per test.

## Layout

```
app/main.py           create_app(), router registration, error -> status code mapping
app/db.py             engine, SessionLocal, get_db dependency, Base
app/models.py         Warehouse, Product, StockLevel, Reservation, Shipment, ShipmentItem, CarrierEvent
app/schemas.py        request and response models
app/routers/          one file per resource, thin: parse, call a service, return
app/services/         the business rules (inventory, shipments, webhooks, reports) and the error types
tests/                conftest fixtures (fresh db, client, query counter) and one file per resource
```

## Conventions

- Services raise `NotFound`, `Conflict` (or a subclass), or `UnknownEvent`; `main.py` maps them to
  404, 409 and 422. Validation failures from the request models are 422.
- Creating a resource returns 201. Everything else that succeeds returns 200.
- `available = on_hand - reserved`. Reservations hold units without removing them from the shelf;
  shipments remove them.
- Carrier event names are matched case-insensitively (carriers are not consistent about this).
- Carriers retry webhooks. Every event carries an `event_id`, and a replayed id must be acknowledged
  with 200 and `duplicate: true` without being applied a second time.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/warehouses` | Create a warehouse. `{code, name}`. 409 on a duplicate code. |
| GET | `/warehouses/{id}/stock` | Stock levels in a warehouse: `sku, on_hand, reserved, available`. |
| PUT | `/warehouses/{id}/stock/{sku}` | Set `on_hand` for a sku in a warehouse (receiving). `{on_hand}`. |
| POST | `/products` | Create a product. `{sku, name, reorder_threshold=5}`. |
| POST | `/reservations` | Hold units: `{warehouse_id, sku, quantity}`. 409 if not enough available. |
| DELETE | `/reservations/{id}` | Release a hold. 409 if already released. |
| POST | `/shipments` | Create a shipment: `{warehouse_id, carrier, items: [{sku, quantity}]}`. Deducts `on_hand`; 409 if any line is short. |
| GET | `/shipments/{id}` | Shipment with items, status, tracking number and carrier events. |
| POST | `/shipments/{id}/status` | Manual status change: `{status}`. 409 if the transition is not allowed. |
| POST | `/webhooks/carrier` | Carrier event: `{event_id, tracking_number, event}`. Events: `picked_up`, `delivered`, `lost`. |
| GET | `/reports/low-stock` | Every stock level whose available quantity is at or below the product's reorder threshold. |

Shipment statuses: `pending -> packed -> in_transit -> delivered`, with `lost` reachable from
`in_transit` and `cancelled` reachable from `pending` or `packed`. `delivered`, `lost` and
`cancelled` are terminal.

## Example

```
curl -s -X POST localhost:8003/warehouses -H 'content-type: application/json' \
  -d '{"code":"BOS","name":"Boston"}'
curl -s -X POST localhost:8003/products -H 'content-type: application/json' \
  -d '{"sku":"WIDGET-1","name":"Widget","reorder_threshold":3}'
curl -s -X PUT localhost:8003/warehouses/1/stock/WIDGET-1 -H 'content-type: application/json' \
  -d '{"on_hand":10}'
curl -s localhost:8003/reports/low-stock
```

## Running by hand (any OS)

`run.sh` is a thin wrapper around the commands below. Use them directly on Windows
(PowerShell), or anywhere `./run.sh` is not available. Python 3.11 or newer.

macOS / Linux:

```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m pytest -q                 # tests
.venv/bin/python -m uvicorn app.main:app --port 8003   # serve
```

Windows (PowerShell):

```
py -3 -m venv .venv                           # or: python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m pytest -q
.venv\Scripts\python -m uvicorn app.main:app --port 8003
```

Reset to the original state. This puts every file the round came with back as it was, so your edits to them are lost. Files you created yourself outside `app/` and `tests/` are left alone:

```
# macOS / Linux
rm -rf app tests app.db .pytest_cache && cp -R .seed/. .
# Windows (PowerShell)
Remove-Item -Recurse -Force app, tests, app.db, .pytest_cache -ErrorAction SilentlyContinue
Copy-Item -Recurse -Force .seed\* .
```
