def test_create_warehouse_returns_201(client):
    res = client.post("/warehouses", json={"code": "NYC", "name": "New York"})
    assert res.status_code == 201
    assert res.json()["code"] == "NYC"


def test_duplicate_warehouse_code_returns_409(client, warehouse):
    res = client.post("/warehouses", json={"code": warehouse["code"], "name": "Again"})
    assert res.status_code == 409


def test_create_product_returns_201(client):
    res = client.post("/products", json={"sku": "GADGET-9", "name": "Gadget"})
    assert res.status_code == 201
    assert res.json()["reorder_threshold"] == 5
