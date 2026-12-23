"""Small request helpers so each test reads as a scenario, not setup."""


def create_customer(client, email="ann@example.com", name="Ann Ortiz"):
    r = client.post("/customers", json={"email": email, "name": name})
    assert r.status_code == 201, r.text
    return r.json()


def create_plan(client, code="starter", price_cents=2000, active=True):
    r = client.post(
        "/plans",
        json={"code": code, "name": code.title(), "price_cents": price_cents, "active": active},
    )
    assert r.status_code == 201, r.text
    return r.json()


def create_coupon(client, code, kind, amount, expires_at=None, single_use=False):
    payload = {"code": code, "kind": kind, "amount": amount, "single_use": single_use}
    if expires_at is not None:
        payload["expires_at"] = expires_at
    r = client.post("/coupons", json=payload)
    assert r.status_code == 201, r.text
    return r.json()


def subscribe(client, customer_id, plan_id):
    r = client.post("/subscriptions", json={"customer_id": customer_id, "plan_id": plan_id})
    assert r.status_code == 201, r.text
    return r.json()


def subscribed_customer(client, price_cents=2000):
    """Customer on a plan at the given price. Returns the subscription."""
    customer = create_customer(client)
    plan = create_plan(client, price_cents=price_cents)
    return subscribe(client, customer["id"], plan["id"])


def apply_coupon(client, subscription_id, code):
    return client.post(f"/subscriptions/{subscription_id}/coupon", json={"code": code})


def preview(client, subscription_id):
    r = client.get(f"/subscriptions/{subscription_id}/invoice-preview")
    assert r.status_code == 200, r.text
    return r.json()


def issue_invoice(client, subscription_id):
    r = client.post(f"/subscriptions/{subscription_id}/invoices")
    assert r.status_code == 201, r.text
    return r.json()


def refund(client, invoice_id, amount_cents):
    return client.post(f"/invoices/{invoice_id}/refunds", json={"amount_cents": amount_cents})
