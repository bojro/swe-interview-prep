from tests.helpers import create_customer, create_plan, subscribe, subscribed_customer


def test_subscribe_creates_an_active_subscription(client):
    customer = create_customer(client)
    plan = create_plan(client)
    r = client.post("/subscriptions", json={"customer_id": customer["id"], "plan_id": plan["id"]})
    assert r.status_code == 201
    body = r.json()
    assert body["status"] == "active"
    assert body["customer_id"] == customer["id"]
    assert body["plan_id"] == plan["id"]
    assert body["coupon_id"] is None


def test_subscribe_with_unknown_customer_is_not_found(client):
    plan = create_plan(client)
    r = client.post("/subscriptions", json={"customer_id": 999, "plan_id": plan["id"]})
    assert r.status_code == 404


def test_subscribe_with_unknown_plan_is_not_found(client):
    customer = create_customer(client)
    r = client.post("/subscriptions", json={"customer_id": customer["id"], "plan_id": 999})
    assert r.status_code == 404


def test_pause_marks_subscription_paused(client):
    sub = subscribed_customer(client)
    r = client.post(f"/subscriptions/{sub['id']}/pause")
    assert r.status_code == 200
    assert r.json()["status"] == "paused"
    assert client.get(f"/subscriptions/{sub['id']}").json()["status"] == "paused"


def test_resume_after_pause_makes_subscription_active_again(client):
    sub = subscribed_customer(client)
    client.post(f"/subscriptions/{sub['id']}/pause")
    r = client.post(f"/subscriptions/{sub['id']}/resume")
    assert r.status_code == 200
    fetched = client.get(f"/subscriptions/{sub['id']}").json()
    assert fetched["status"] == "active"
    assert fetched["paused_at"] is None


def test_resume_of_active_subscription_is_a_conflict(client):
    sub = subscribed_customer(client)
    r = client.post(f"/subscriptions/{sub['id']}/resume")
    assert r.status_code == 409


def test_listing_a_customers_subscriptions_uses_a_bounded_number_of_queries(client, query_count):
    customer = create_customer(client)
    plans = [create_plan(client, code=f"plan-{i}", price_cents=1000 * (i + 1)) for i in range(4)]
    for plan in plans:
        subscribe(client, customer["id"], plan["id"])

    query_count.reset()
    r = client.get(f"/customers/{customer['id']}/subscriptions")
    assert r.status_code == 200
    assert [row["plan_code"] for row in r.json()] == ["plan-0", "plan-1", "plan-2", "plan-3"]
    assert query_count.n <= 3
