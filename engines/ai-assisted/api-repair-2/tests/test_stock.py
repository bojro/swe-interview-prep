from tests.conftest import level_for


def test_receive_stock_creates_level(client, warehouse, stock):
    sku = stock(on_hand=12)
    row = level_for(client, warehouse["id"], sku)
    assert row == {"sku": sku, "on_hand": 12, "reserved": 0, "available": 12}


def test_receive_stock_for_unknown_warehouse_returns_404(client, stock):
    sku = stock()
    res = client.put(f"/warehouses/999/stock/{sku}", json={"on_hand": 1})
    assert res.status_code == 404


def test_reserve_reduces_available(client, warehouse, stock):
    sku = stock(on_hand=10)
    res = client.post(
        "/reservations", json={"warehouse_id": warehouse["id"], "sku": sku, "quantity": 3}
    )
    assert res.status_code == 201
    row = level_for(client, warehouse["id"], sku)
    assert row["reserved"] == 3
    assert row["available"] == 7


def test_reserve_exact_available_quantity_succeeds(client, warehouse, stock):
    sku = stock(on_hand=5)
    res = client.post(
        "/reservations", json={"warehouse_id": warehouse["id"], "sku": sku, "quantity": 5}
    )
    assert res.status_code == 201
    assert level_for(client, warehouse["id"], sku)["available"] == 0


def test_reserve_more_than_available_returns_409(client, warehouse, stock):
    sku = stock(on_hand=5)
    res = client.post(
        "/reservations", json={"warehouse_id": warehouse["id"], "sku": sku, "quantity": 6}
    )
    assert res.status_code == 409
    assert level_for(client, warehouse["id"], sku)["reserved"] == 0


def test_reserve_negative_quantity_returns_422(client, warehouse, stock):
    sku = stock(on_hand=5)
    res = client.post(
        "/reservations", json={"warehouse_id": warehouse["id"], "sku": sku, "quantity": -4}
    )
    assert res.status_code == 422
    assert level_for(client, warehouse["id"], sku)["available"] == 5


def test_release_returns_units_to_available(client, warehouse, stock):
    sku = stock(on_hand=10)
    reservation = client.post(
        "/reservations", json={"warehouse_id": warehouse["id"], "sku": sku, "quantity": 4}
    ).json()
    assert level_for(client, warehouse["id"], sku)["available"] == 6

    res = client.delete(f"/reservations/{reservation['id']}")
    assert res.status_code == 200
    assert res.json()["status"] == "released"
    assert level_for(client, warehouse["id"], sku)["available"] == 10



def test_release_twice_returns_409(client, warehouse, stock):
    sku = stock(on_hand=10)
    reservation = client.post(
        "/reservations", json={"warehouse_id": warehouse["id"], "sku": sku, "quantity": 2}
    ).json()
    assert client.delete(f"/reservations/{reservation['id']}").status_code == 200
    assert client.delete(f"/reservations/{reservation['id']}").status_code == 409
