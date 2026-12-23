from tests.helpers import apply_coupon, create_coupon, issue_invoice, subscribed_customer


def test_preview_without_a_coupon_is_the_plan_price(client):
    sub = subscribed_customer(client, price_cents=2500)
    r = client.get(f"/subscriptions/{sub['id']}/invoice-preview")
    assert r.status_code == 200
    body = r.json()
    assert body["plan_code"] == "starter"
    assert body["coupon_code"] is None
    assert body["discount_cents"] == 0
    assert body["total_cents"] == 2500


def test_issuing_an_invoice_snapshots_the_preview_and_marks_it_paid(client):
    sub = subscribed_customer(client, price_cents=2000)
    create_coupon(client, "SAVE10", "percent", 10)
    apply_coupon(client, sub["id"], "SAVE10")

    invoice = issue_invoice(client, sub["id"])
    assert invoice["subtotal_cents"] == 2000
    assert invoice["discount_cents"] == 200
    assert invoice["total_cents"] == 1800
    assert invoice["paid_cents"] == 1800
    assert invoice["refunded_cents"] == 0
    assert invoice["status"] == "paid"
    assert client.get(f"/invoices/{invoice['id']}").json() == invoice


def test_paused_subscription_cannot_be_invoiced(client):
    sub = subscribed_customer(client)
    client.post(f"/subscriptions/{sub['id']}/pause")
    r = client.post(f"/subscriptions/{sub['id']}/invoices")
    assert r.status_code == 409
