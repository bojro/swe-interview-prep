# ANSWERS (sealed: interviewer only)

Shipped state: 24 tests, 9 fail. Fixed state: 24 pass.

## Part 1: seeded bugs

| # | File:line | Shape | Root cause | Minimal fix | Tests unblocked |
| --- | --- | --- | --- | --- | --- |
| 1 | `app/services/inventory.py:86` | inverted / off-by-one comparison | `reserve` rejects when `quantity >= available`, so holding exactly what is left fails. | `if quantity > level.available:` | `test_reserve_exact_available_quantity_succeeds` |
| 2 | `app/services/inventory.py:104-106` | missing commit | `release` decrements `reserved` and sets the status but never commits; the session closes at the end of the request and SQLAlchemy rolls the change back. The response body looks right because the objects were mutated in memory. | add `db.commit()` before `return reservation` | `test_release_returns_units_to_available`, `test_release_twice_returns_409` |
| 3 | `app/schemas.py:50` | missing validation | `ReservationCreate.quantity` is a bare `int`, so a negative hold goes through and increases availability. (`ShipmentItemIn.quantity` on line 64 has the `gt=0` the author forgot here.) | `quantity: int = Field(gt=0)` | `test_reserve_negative_quantity_returns_422` |
| 4 | `app/services/shipments.py:36-39` | swallowed exception | `create_shipment` catches `InsufficientStock` from `inventory.deduct`, logs a warning, and carries on, so a short shipment is created anyway and stock is left inconsistent. The 409 mapping already exists in `main.py`; the exception just never reaches it. | delete the `try/except`, call `inventory.deduct(...)` directly | `test_create_shipment_with_insufficient_stock_returns_409` |
| 5 | `app/services/webhooks.py:25` | case-sensitive match | event names are looked up as sent; `Picked_Up` misses `EVENT_STATUS` and is rejected as unknown (422). README says matching is case-insensitive. | `EVENT_STATUS.get(payload.event.lower())` | `test_event_name_is_matched_case_insensitively` |
| 6 | `app/services/webhooks.py:17-33` | missing idempotency | no lookup on `event_id` before applying the event; a carrier retry re-runs the transition (`in_transit -> in_transit`) and gets 409. | before computing `new_status`: `if db.scalar(select(CarrierEvent).where(CarrierEvent.event_id == payload.event_id)) is not None: return shipment, True` | `test_replayed_event_is_acknowledged_once` |
| 7 | `app/services/reports.py:9` | N+1 query | `low_stock` loads every `StockLevel`, then touches `level.product` and `level.warehouse` in the loop; each product is a lazy load, so 25 levels cost 27 queries. | `select(StockLevel).options(joinedload(StockLevel.product), joinedload(StockLevel.warehouse)).order_by(StockLevel.id)` (import `joinedload` from `sqlalchemy.orm`); `selectinload` also passes (3 queries) | `test_low_stock_report_uses_bounded_query_count` |
| 8 | `app/routers/products.py:11` | wrong status code | `POST /products` has no `status_code=201`, so it returns 200 while every other create returns 201. | `@router.post("", response_model=ProductOut, status_code=201)` | `test_create_product_returns_201` |

Bugs 1, 2, 4, 5, 6 and 7 live in `app/services/`; 3 is in `schemas.py`; 8 is in a router.

BRIEF.md names symptoms 1 (bug 1), 2 (bug 2), 3 (bugs 6 and 5) and 4 (bug 7). Bugs 3, 4 and 8 are
only revealed by the suite.

### Fixed `apply_carrier_event` for reference

```python
def apply_carrier_event(db: Session, payload: CarrierEventIn) -> tuple[Shipment, bool]:
    shipment = db.scalar(
        select(Shipment).where(Shipment.tracking_number == payload.tracking_number)
    )
    if shipment is None:
        raise NotFound(f"no shipment with tracking number {payload.tracking_number!r}")

    seen = db.scalar(select(CarrierEvent).where(CarrierEvent.event_id == payload.event_id))
    if seen is not None:
        return shipment, True

    new_status = EVENT_STATUS.get(payload.event.lower())
    if new_status is None:
        raise UnknownEvent(f"unknown carrier event {payload.event!r}")

    shipments.transition(shipment, new_status)
    db.add(CarrierEvent(event_id=payload.event_id, shipment_id=shipment.id, event=payload.event))
    db.commit()
    db.refresh(shipment)
    return shipment, False
```

Probe if the candidate puts the duplicate check after the unknown-event check: order matters little
for the tests but a replay of an event we once rejected should still be rejected, and a replay whose
first delivery was stored should be acked, so checking stored events first is the cleaner rule.

Probe on bug 7 if the candidate reaches for `selectinload`: both pass; ask when one beats the other
(joinedload = one wide row set, selectinload = one extra `IN (...)` query per relationship, better
for collections). Ask what the number would be if the report crossed ten warehouses.

Probe on bug 2 if the candidate adds the commit in the router instead of the service: works, but
every other service commits itself; ask which layer should own the transaction and why consistency
matters here.

## Part 2 reference

### 2.1 Daily low-stock email

Clarifying questions a strong candidate asks first:
- Who receives it, and is the recipient list per merchant, per warehouse, or one ops inbox?
- What time, in which timezone, and does "daily" mean skip the email when nothing is low?
- Same content as `/reports/low-stock` (at-or-below threshold) or a different cut (only newly low
  since yesterday, grouped by warehouse, sorted by how far below)?
- Do we have an email provider or a sending service already? Can I stub it?
- What does "it did not send" look like to ops: a log line, an alert, a retry?
- Does it need to be idempotent (one send per day even if the job runs twice)?

Reference approach, not full code:
- `app/services/notifications.py`: `build_low_stock_digest(rows) -> (subject, body)` as a pure
  function over the existing report output; `send_low_stock_digest(db, mailer, recipients)` that
  calls `reports.low_stock(db)`, returns early on empty, renders, calls `mailer.send(...)`.
- A `Mailer` protocol with a `ConsoleMailer` (prints) and a test fake that records calls. The real
  provider is a later swap.
- A `LowStockDigest` row (`sent_on` date, unique) written in the same transaction as the send, so a
  second run on the same day is a no-op.
- Trigger: a `scripts/send_low_stock.py` entry point for cron (or an admin
  `POST /reports/low-stock/send` behind auth) rather than a thread inside the web process. Mention
  Celery beat / APScheduler as the next step if the service already has a worker.
- Tests: fake mailer, three levels low, assert one call with the three skus in the body; empty
  report sends nothing; running twice sends once.
- Point out that the N+1 fix from Part 1 is what makes this job cheap for the big merchant.

### 2.2 Lost shipment: restock and notify the customer

Clarifying questions:
- Where does the stock go back: the origin warehouse's `on_hand`? What if the shipment was partially
  lost or partially delivered?
- Is `lost` final? Carriers sometimes find packages. If it can come back, restocking is wrong or
  needs reversing.
- Shipments have no customer today. Where does the customer email come from: a field on the
  shipment, an order service we call, a foreign key?
- What do we tell them, and through what: an email now, or an event another system turns into a
  message? Does support want a copy?
- Should this happen inside the webhook request (carriers want fast acks) or in a background job?
- What if the restock succeeds and the notification fails, or the other way round?
- Does the replay protection from Part 1 cover this (a retried `lost` event must not restock twice)?

Reference approach:
- Add `customer_email: str | None` to `Shipment` and `ShipmentCreate`.
- `inventory.restock(db, shipment)`: for each item, find the level for `(shipment.warehouse_id,
  item.product_id)` and add `item.quantity` back to `on_hand`. No commit; the caller owns it.
- In `webhooks.apply_carrier_event`, after `transition` succeeds and `new_status == "lost"`, call
  `inventory.restock` and enqueue or send the customer notice through a `Notifier` dependency
  (stub in tests), then commit once so the status change, the restock and the event row land
  together.
- Idempotency comes for free from the event_id check plus the transition table (`lost` is
  terminal), but say so out loud and add a `restocked_at` timestamp on the shipment as a belt.
- Tests: `lost` event restores `on_hand`; replayed `lost` event does not restore twice; notifier
  called once with the shipment's email; a shipment without an email restocks and skips the notice.
- Stronger candidates will suggest emitting a `shipment.lost` domain event and letting a separate
  consumer handle the email, keeping the webhook handler fast; that is the right answer at scale and
  the wrong one for Thursday's deploy. Reward noticing the tradeoff.
