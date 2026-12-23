from tests.helpers import apply_coupon, create_coupon, create_plan, create_customer, preview, subscribe, subscribed_customer


def test_percent_coupon_reduces_the_invoice_preview(client):
    sub = subscribed_customer(client, price_cents=2000)
    create_coupon(client, "SAVE10", "percent", 10)
    r = apply_coupon(client, sub["id"], "SAVE10")
    assert r.status_code == 200
    p = preview(client, sub["id"])
    assert p["subtotal_cents"] == 2000
    assert p["discount_cents"] == 200
    assert p["total_cents"] == 1800


def test_fixed_coupon_reduces_the_invoice_preview(client):
    sub = subscribed_customer(client, price_cents=2000)
    create_coupon(client, "FIVEOFF", "fixed", 500)
    apply_coupon(client, sub["id"], "FIVEOFF")
    p = preview(client, sub["id"])
    assert p["discount_cents"] == 500
    assert p["total_cents"] == 1500


def test_fixed_coupon_larger_than_the_plan_price_brings_total_to_zero(client):
    sub = subscribed_customer(client, price_cents=1500)
    create_coupon(client, "BIGGIFT", "fixed", 5000)
    apply_coupon(client, sub["id"], "BIGGIFT")
    p = preview(client, sub["id"])
    assert p["discount_cents"] == 1500
    assert p["total_cents"] == 0


def test_percent_discount_is_rounded_to_the_nearest_cent(client):
    sub = subscribed_customer(client, price_cents=1999)
    create_coupon(client, "SAVE15", "percent", 15)
    apply_coupon(client, sub["id"], "SAVE15")
    p = preview(client, sub["id"])
    assert p["discount_cents"] == 300
    assert p["total_cents"] == 1699


def test_coupon_code_matches_regardless_of_letter_case(client):
    sub = subscribed_customer(client)
    create_coupon(client, "SAVE10", "percent", 10)
    r = apply_coupon(client, sub["id"], "save10")
    assert r.status_code == 200
    assert preview(client, sub["id"])["coupon_code"] == "SAVE10"


def test_unknown_coupon_code_is_not_found(client):
    sub = subscribed_customer(client)
    r = apply_coupon(client, sub["id"], "NOPE")
    assert r.status_code == 404


def test_expired_coupon_cannot_be_applied(client):
    sub = subscribed_customer(client)
    create_coupon(client, "OLDNEWS", "percent", 10, expires_at="2020-01-01T00:00:00")
    r = apply_coupon(client, sub["id"], "OLDNEWS")
    assert r.status_code == 409
    assert preview(client, sub["id"])["coupon_code"] is None


def test_coupon_that_expires_in_the_future_can_be_applied(client):
    sub = subscribed_customer(client)
    create_coupon(client, "STILLGOOD", "percent", 10, expires_at="2099-01-01T00:00:00")
    r = apply_coupon(client, sub["id"], "STILLGOOD")
    assert r.status_code == 200
    assert preview(client, sub["id"])["discount_cents"] == 200


def test_single_use_coupon_rejects_a_second_subscription(client):
    plan = create_plan(client)
    first = subscribe(client, create_customer(client, email="a@example.com")["id"], plan["id"])
    second = subscribe(client, create_customer(client, email="b@example.com")["id"], plan["id"])
    create_coupon(client, "ONCE", "fixed", 300, single_use=True)

    assert apply_coupon(client, first["id"], "ONCE").status_code == 200
    r = apply_coupon(client, second["id"], "ONCE")
    assert r.status_code == 409
    assert preview(client, second["id"])["discount_cents"] == 0
