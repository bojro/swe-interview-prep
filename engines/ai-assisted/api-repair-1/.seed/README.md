# Billing API (v2)

A small subscription billing service: customers subscribe to plans, can pause and resume,
can attach a coupon, get invoiced, and can be refunded. FastAPI + SQLAlchemy 2 + SQLite.

## Run

```
./run.sh setup             # create .venv and install requirements (the other commands do this too)
./run.sh test              # whole suite
./run.sh test -k refund    # subset
./run.sh serve             # dev server on http://127.0.0.1:8000 (docs at /docs)
./run.sh reset             # WIPES your edits: restore the original app/ and tests/, delete app.db
```

The first `./run.sh` call creates `.venv` (Python 3.11 or newer) and installs `requirements.txt`.
The dev server uses `app.db` in this directory; tests use a fresh in-memory database each.

## Layout

```
app/main.py              create_app(), router registration
app/db.py                engine, SessionLocal, get_db dependency
app/models.py            Customer, Plan, Coupon, Subscription, Invoice, Refund
app/schemas.py           request and response models
app/routers/             one file per resource
app/services/pricing.py  discount and invoice preview maths
app/services/coupons.py  coupon lookup and redemption rules
app/services/refunds.py  refund rules and invoice status
tests/                   pytest suite (conftest has the client and a query counter)
```

## Endpoints

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/customers` | 201. Email is stored lowercase and must be unique (409 on a duplicate). |
| GET | `/customers/{id}` | 404 if unknown. |
| GET | `/customers/{id}/subscriptions` | List with plan code and status. |
| POST | `/plans` | 201. `code` is lowercased and unique. `price_cents` is the monthly price. |
| GET | `/plans`, `/plans/{id}` | |
| POST | `/coupons` | 201. `kind` is `percent` (amount = points, max 100) or `fixed` (amount = cents). Optional `expires_at`, `single_use`. |
| GET | `/coupons/{code}` | 404 if unknown. |
| POST | `/subscriptions` | 201. Body `{customer_id, plan_id}`. 404 for an unknown customer or plan, 409 if the plan is inactive. |
| GET | `/subscriptions/{id}` | |
| POST | `/subscriptions/{id}/pause` | 409 unless the subscription is active. |
| POST | `/subscriptions/{id}/resume` | 409 unless the subscription is paused. |
| POST | `/subscriptions/{id}/coupon` | Body `{code}`. 404 unknown code; 409 if expired, used up, or the subscription already has a coupon. |
| GET | `/subscriptions/{id}/invoice-preview` | Subtotal, discount, total for the next invoice. Nothing is written. |
| POST | `/subscriptions/{id}/invoices` | 201. Issues the next invoice and captures payment (simulated), so it is created with status `paid`. 409 if the subscription is not active. |
| GET | `/invoices/{id}` | |
| POST | `/invoices/{id}/refunds` | 201. Body `{amount_cents}` (must be positive). 409 if the amount exceeds what is left to refund. |

Errors are JSON: `{"detail": "..."}`. Validation failures are 422.

## Business rules

- All money is integer cents.
- Coupon codes are case-insensitive: `SAVE10` and `save10` are the same coupon. Codes are stored uppercase.
- A percent coupon takes `amount` percent off the plan price, rounded to the nearest cent. A fixed coupon takes
  `amount` cents off, never more than the plan price. Totals never go below zero.
- A coupon with `expires_at` in the past cannot be applied. A `single_use` coupon can be applied to one
  subscription only. A subscription holds at most one coupon.
- Issuing an invoice snapshots the preview amounts. `paid_cents` equals `total_cents` at issue.
- Refunds may be partial. The sum of refunds on an invoice can never exceed `paid_cents`. An invoice moves
  `paid` -> `partially_refunded` -> `refunded` as refunds accumulate.

## Quick check with curl

```
curl -s -X POST localhost:8000/customers -H 'content-type: application/json' \
  -d '{"email":"ann@example.com","name":"Ann Ortiz"}'
curl -s -X POST localhost:8000/plans -H 'content-type: application/json' \
  -d '{"code":"starter","name":"Starter","price_cents":2000}'
curl -s -X POST localhost:8000/subscriptions -H 'content-type: application/json' \
  -d '{"customer_id":1,"plan_id":1}'
curl -s localhost:8000/subscriptions/1/invoice-preview
```

## Running by hand (any OS)

`run.sh` is a thin wrapper around the commands below. Use them directly on Windows
(PowerShell), or anywhere `./run.sh` is not available. Python 3.11 or newer.

macOS / Linux:

```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m pytest -q                 # tests
.venv/bin/python -m uvicorn app.main:app --reload --port 8000   # serve
```

Windows (PowerShell):

```
py -3 -m venv .venv                           # or: python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m pytest -q
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

Reset to the original state. This puts every file the round came with back as it was, so your edits to them are lost. Files you created yourself outside `app/` and `tests/` are left alone:

```
# macOS / Linux
rm -rf app tests app.db .pytest_cache && cp -R .seed/. .
# Windows (PowerShell)
Remove-Item -Recurse -Force app, tests, app.db, .pytest_cache -ErrorAction SilentlyContinue
Copy-Item -Recurse -Force .seed\* .
```
