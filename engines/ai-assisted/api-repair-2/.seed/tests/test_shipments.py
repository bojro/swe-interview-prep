from tests.conftest import level_for


def test_create_shipment_deducts_stock(client, warehouse, stock):
    sku = stock(on_hand=10)
    res = client.post(
        "/shipments",
        json={
            "warehouse_id": warehouse["id"],
            "carrier": "ups",
            "items": [{"sku": sku, "quantity": 4}],
        },
    )
    assert res.status_code == 201
    body = res.json()
    assert body["status"] == "pending"
    assert body["tracking_number"]
    assert body["items"] == [{"sku": sku, "quantity": 4}]
    assert level_for(client, warehouse["id"], sku)["on_hand"] == 6


def test_create_shipment_with_insufficient_stock_returns_409(client, warehouse, stock):
    sku = stock(on_hand=3)
    res = client.post(
        "/shipments",
        json={
            "warehouse_id": warehouse["id"],
            "carrier": "ups",
            "items": [{"sku": sku, "quantity": 5}],
        },
    )
    assert res.status_code == 409
    assert level_for(client, warehouse["id"], sku)["on_hand"] == 3



def test_get_unknown_shipment_returns_404(client):
    assert client.get("/shipments/777").status_code == 404



def test_invalid_status_transition_returns_409(client, warehouse, stock):
    sku = stock(on_hand=10)
    shipment = client.post(
        "/shipments",
        json={
            "warehouse_id": warehouse["id"],
            "carrier": "ups",
            "items": [{"sku": sku, "quantity": 1}],
        },
    ).json()
    res = client.post(f"/shipments/{shipment['id']}/status", json={"status": "delivered"})
    assert res.status_code == 409
    assert client.get(f"/shipments/{shipment['id']}").json()["status"] == "pending"
