from tests.helpers import issue_invoice, refund, subscribed_customer


def paid_invoice(client, price_cents=1000):
    sub = subscribed_customer(client, price_cents=price_cents)
    return issue_invoice(client, sub["id"])


def test_partial_refund_leaves_invoice_partially_refunded(client):
    invoice = paid_invoice(client, 1000)
    r = refund(client, invoice["id"], 400)
    assert r.status_code == 201
    assert r.json()["amount_cents"] == 400
    assert r.json()["invoice_status"] == "partially_refunded"
    fetched = client.get(f"/invoices/{invoice['id']}").json()
    assert fetched["refunded_cents"] == 400
    assert fetched["status"] == "partially_refunded"


def test_refunding_the_full_amount_marks_invoice_refunded(client):
    invoice = paid_invoice(client, 1000)
    r = refund(client, invoice["id"], 1000)
    assert r.status_code == 201
    assert r.json()["invoice_status"] == "refunded"
    assert client.get(f"/invoices/{invoice['id']}").json()["status"] == "refunded"


def test_partial_refunds_that_add_up_to_the_total_mark_invoice_refunded(client):
    invoice = paid_invoice(client, 1000)
    refund(client, invoice["id"], 600)
    r = refund(client, invoice["id"], 400)
    assert r.status_code == 201
    fetched = client.get(f"/invoices/{invoice['id']}").json()
    assert fetched["refunded_cents"] == 1000
    assert fetched["status"] == "refunded"


def test_refund_larger_than_the_remaining_balance_is_a_conflict(client):
    invoice = paid_invoice(client, 1000)
    refund(client, invoice["id"], 700)
    r = refund(client, invoice["id"], 400)
    assert r.status_code == 409
    assert client.get(f"/invoices/{invoice['id']}").json()["refunded_cents"] == 700
