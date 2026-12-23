# ANSWERS (sealed; interviewer only)

Shipped state: 25 tests, 10 fail, 15 pass. With every fix below applied: 25 pass.

## Seeded bugs

| # | Shape | File:line | Root cause | Minimal fix | Tests unblocked |
| --- | --- | --- | --- | --- | --- |
| 1 | wrong rounding in a pricing helper | `app/services/pricing.py:11` | Percent discount uses integer floor division (`subtotal * pct // 100`), so 15% of 1999 is 299 instead of 300. README says nearest cent. | `return round(subtotal_cents * coupon.amount / 100)` | `test_percent_discount_is_rounded_to_the_nearest_cent` |
| 2 | inverted comparison | `app/services/coupons.py:40` | Expiry check is backwards: a coupon is rejected when `expires_at > now` (still valid) and accepted when it is in the past. | `coupon.expires_at < utcnow()` | `test_expired_coupon_cannot_be_applied`, `test_coupon_that_expires_in_the_future_can_be_applied` |
| 3 | case-sensitive lookup | `app/services/coupons.py:30` | `find_by_code` compares the raw input against stored codes, which are always uppercased on create, so `save10` never matches `SAVE10`. | `Coupon.code == code.upper()` (or `func.upper(Coupon.code) == code.upper()`) | `test_coupon_code_matches_regardless_of_letter_case` |
| 4 | missing commit | `app/routers/subscriptions.py:57` (the `resume` handler) | `resume` mutates the row and returns it but never calls `db.commit()`; the session closes at request end and the change is rolled back. `pause` right above it commits. | add `db.commit()` after `sub.paused_at = None` | `test_resume_after_pause_makes_subscription_active_again` |
| 5 | missing validation (unknown id -> 500) | `app/routers/subscriptions.py:25` | `subscribe` checks the customer exists but not the plan; `db.get` returns `None` and `plan.active` raises `AttributeError`, so an unknown plan id is a 500 instead of a 404. | before line 25: `if plan is None: raise HTTPException(status_code=404, detail="plan not found")` | `test_subscribe_with_unknown_plan_is_not_found` |
| 6 | wrong status code | `app/routers/invoices.py:30` | Over-refund is mapped to 400; README and the suite say 409 (conflict with the invoice's remaining balance). | `status_code=409` | `test_refund_larger_than_the_remaining_balance_is_a_conflict` |
| 7 | stale derived value | `app/services/refunds.py:31` | Invoice status is computed from `refunded_cents` before the new refund is added to it, so the status always lags one refund behind: a full refund, or a partial one that reaches the total, stays `partially_refunded`. | swap lines 31 and 32 (increment first, then `invoice.status = status_for(invoice)`) | `test_refunding_the_full_amount_marks_invoice_refunded`, `test_partial_refunds_that_add_up_to_the_total_mark_invoice_refunded` |
| 8 | swallowed exception | `app/routers/customers.py:27` | Duplicate email violates the unique constraint; the `except IntegrityError` rolls back and then falls through to `return customer`. The transient object has `id=None`, so the response fails validation and the client gets a 500 (`ResponseValidationError`) instead of a 409. | inside the except: `raise HTTPException(status_code=409, detail="email already registered")` after the rollback | `test_create_customer_with_existing_email_is_a_conflict` |

Bugs 1, 2, 3, 7 are in `app/services/`. No test name, comment, or TODO points at any of them.

Failing-test to bug map, as the candidate will see it:

```
test_coupons.py::test_percent_discount_is_rounded_to_the_nearest_cent            -> 1
test_coupons.py::test_coupon_code_matches_regardless_of_letter_case              -> 3
test_coupons.py::test_expired_coupon_cannot_be_applied                           -> 2
test_coupons.py::test_coupon_that_expires_in_the_future_can_be_applied           -> 2
test_customers.py::test_create_customer_with_existing_email_is_a_conflict        -> 8
test_refunds.py::test_refunding_the_full_amount_marks_invoice_refunded           -> 7
test_refunds.py::test_partial_refunds_that_add_up_to_the_total_mark_invoice_refunded -> 7
test_refunds.py::test_refund_larger_than_the_remaining_balance_is_a_conflict     -> 6
test_subscriptions.py::test_subscribe_with_unknown_plan_is_not_found             -> 5
test_subscriptions.py::test_resume_after_pause_makes_subscription_active_again   -> 4
```

Notes for the interviewer:
- BRIEF.md names symptoms for bugs 1, 4, 3, 7 only. Bugs 2, 5, 6, 8 surface only through the suite.
- Bug 5 and bug 8 fail with a traceback rather than an assertion (TestClient re-raises server
  exceptions). A strong candidate reads the traceback top to bottom; a weak one adds `try/except`.
- Bug 2 is the one most likely to be "fixed" wrong: candidates sometimes delete the expiry check
  entirely, which makes the future-expiry test pass and the expired test fail. Ask them to run both.
- Bug 7: an acceptable alternative fix is to recompute status from the stored amounts in the GET handler.
  Ask why they prefer one over the other (derived state on write vs on read).
- Bug 8: the "right" fix can also be a pre-check `select` before the insert. If they do that, ask what
  happens under two concurrent requests, and whether the constraint should stay.

## Part 2

### 2.1 "Finance wants refunds to show up on the invoice"

Clarifying questions a strong candidate asks first:
- Show up where: the `GET /invoices/{id}` response, a separate `GET /invoices/{id}/refunds`, or both?
- Which fields per refund: amount, timestamp, a reason or reference, who issued it?
- Should the invoice also carry a `net_cents` (paid minus refunded) so finance does not compute it?
- Does the invoice preview need to change? (No: previews are for the next invoice, which has no refunds.)
- Ordering of the list, and does it ever need pagination? (An invoice has a handful of refunds; no.)
- Is this a breaking change for anyone reading `GET /invoices/{id}` today? Adding fields is additive.

Reference approach (sketch):
- `schemas.py`: add `RefundLine(id, amount_cents, created_at)` with `from_attributes=True`; add
  `refunds: list[RefundLine] = []` and `net_cents: int` to `InvoiceOut`.
- `models.py`: the `Invoice.refunds` relationship already exists. Give it `order_by="Refund.id"`.
- `routers/invoices.py`: in `get_invoice`, load with `selectinload(Invoice.refunds)` (one extra query,
  not N), build `InvoiceOut` with `net_cents=invoice.paid_cents - invoice.refunded_cents`. Or add
  `net_cents` as a `@property` on the model and let `from_attributes` pick it up.
- Optional: accept `reason: str | None` in `RefundIn`, store it on `Refund`.
- Tests: refund twice, GET the invoice, assert two lines in order and `net_cents`. Use the
  `query_count` fixture to assert the GET stays at <= 3 queries.

### 2.2 "Coupons should be allowed to stack, but marketing is worried about abuse"

Clarifying questions a strong candidate asks first:
- How many coupons per subscription? Two (one percent promo plus one fixed credit) or unlimited?
- Can two coupons of the same kind stack, or only one percent plus one fixed?
- Order of application: percent off the plan price first, then fixed credit? (That is the usual
  convention and the one marketing probably assumes.)
- What is the abuse they fear: a free plan? Then is the rule a floor on the total (never below some
  minimum), a cap on total discount (never more than X% of the plan price), or both?
- Can the same code be applied twice to one subscription? (Should be no.)
- Does `single_use` still mean one subscription, or one redemption across the stack?
- Do existing subscriptions with one coupon keep working unchanged? (Must: migration-safe.)
- Should the invoice preview expose the per-coupon breakdown so support can explain the total?

Reference approach (sketch):
- Data model: replace `Subscription.coupon_id` with a `subscription_coupons` association table
  (`subscription_id`, `coupon_id`, `applied_at`, unique on the pair). Keep a `coupons` relationship
  on `Subscription`. For a short-session solution it is acceptable to leave `coupon_id` as the
  "first" slot and add a second nullable `coupon2_id`; say out loud that it is a stopgap.
- `services/coupons.py`: `apply` enforces the limits in one place: max N coupons (say 2), no
  duplicate code on the same subscription, at most one `percent` coupon, expiry and single-use as
  today. Raise `CouponStackLimit` (409).
- `services/pricing.py`: `discount_for(coupons, subtotal)` applies percent coupons first on the plan
  price, then fixed ones, then applies the abuse rule: cap total discount at, for example, 50% of the
  plan price, or enforce a minimum chargeable amount. Expose `lines: [{code, discount_cents}]` in the
  preview.
- The cap value belongs in config, not in code, and the product owner picks it.
- Tests: two coupons stack in the expected order; third is 409; same code twice is 409; two percent
  coupons is 409; a stack that would exceed the cap is clipped and the preview says so.
