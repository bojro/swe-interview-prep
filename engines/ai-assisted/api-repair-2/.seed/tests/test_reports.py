def test_low_stock_report_lists_levels_at_or_below_threshold(client, warehouse, stock):
    stock(sku="LOW-1", on_hand=2, reorder_threshold=3)
    stock(sku="EDGE-1", on_hand=3, reorder_threshold=3)
    stock(sku="FINE-1", on_hand=20, reorder_threshold=3)

    res = client.get("/reports/low-stock")
    assert res.status_code == 200
    rows = {row["sku"]: row for row in res.json()}
    assert set(rows) == {"LOW-1", "EDGE-1"}
    assert rows["LOW-1"] == {
        "warehouse_code": "BOS",
        "sku": "LOW-1",
        "product_name": "Product LOW-1",
        "available": 2,
        "reorder_threshold": 3,
    }


def test_low_stock_report_counts_reserved_units_as_unavailable(client, warehouse, stock):
    sku = stock(on_hand=5, reorder_threshold=3)
    client.post("/reservations", json={"warehouse_id": warehouse["id"], "sku": sku, "quantity": 3})
    rows = client.get("/reports/low-stock").json()
    assert [row["sku"] for row in rows] == [sku]
    assert rows[0]["available"] == 2


def test_low_stock_report_uses_bounded_query_count(client, warehouse, stock, query_counter):
    for i in range(25):
        stock(sku=f"SKU-{i:02d}", on_hand=1, reorder_threshold=3)

    query_counter.reset()
    res = client.get("/reports/low-stock")
    assert res.status_code == 200
    assert len(res.json()) == 25
    assert query_counter.count <= 3, f"low-stock report issued {query_counter.count} queries"
