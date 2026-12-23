def _event(shipment, event, event_id):
    return {
        "event_id": event_id,
        "tracking_number": shipment["tracking_number"],
        "event": event,
    }


def test_picked_up_event_moves_packed_shipment_to_in_transit(client, packed_shipment):
    res = client.post("/webhooks/carrier", json=_event(packed_shipment, "picked_up", "evt-1"))
    assert res.status_code == 200
    assert res.json() == {
        "shipment_id": packed_shipment["id"],
        "status": "in_transit",
        "duplicate": False,
    }


def test_event_name_is_matched_case_insensitively(client, packed_shipment):
    res = client.post("/webhooks/carrier", json=_event(packed_shipment, "Picked_Up", "evt-1"))
    assert res.status_code == 200
    assert res.json()["status"] == "in_transit"


def test_replayed_event_is_acknowledged_once(client, packed_shipment):
    first = client.post("/webhooks/carrier", json=_event(packed_shipment, "picked_up", "evt-9"))
    second = client.post("/webhooks/carrier", json=_event(packed_shipment, "picked_up", "evt-9"))
    assert first.status_code == 200
    assert second.status_code == 200
    assert second.json()["duplicate"] is True

    shipment = client.get(f"/shipments/{packed_shipment['id']}").json()
    assert shipment["status"] == "in_transit"
    assert [e["event_id"] for e in shipment["events"]] == ["evt-9"]


def test_lost_event_marks_shipment_lost(client, packed_shipment):
    client.post("/webhooks/carrier", json=_event(packed_shipment, "picked_up", "evt-1"))
    res = client.post("/webhooks/carrier", json=_event(packed_shipment, "lost", "evt-2"))
    assert res.status_code == 200
    assert res.json()["status"] == "lost"


def test_event_for_unknown_tracking_number_returns_404(client):
    res = client.post(
        "/webhooks/carrier",
        json={"event_id": "evt-1", "tracking_number": "TRK00009999", "event": "picked_up"},
    )
    assert res.status_code == 404


def test_delivered_event_on_pending_shipment_returns_409(client, warehouse, stock):
    sku = stock(on_hand=10)
    shipment = client.post(
        "/shipments",
        json={
            "warehouse_id": warehouse["id"],
            "carrier": "ups",
            "items": [{"sku": sku, "quantity": 1}],
        },
    ).json()
    res = client.post("/webhooks/carrier", json=_event(shipment, "delivered", "evt-1"))
    assert res.status_code == 409
