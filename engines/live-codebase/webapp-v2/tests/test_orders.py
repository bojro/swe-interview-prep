from pony.orm import db_session

from app.models import Book, Order


def book_id(isbn):
    with db_session:
        return Book.get(isbn=isbn).id


def test_place_order_deducts_stock_and_computes_total(client):
    emma = book_id("9780141439587")
    beloved = book_id("9781400033416")
    response = client.post(
        "/api/orders",
        json={"customer_email": "quinn@example.com", "items": [{"book_id": emma, "quantity": 2}, {"book_id": beloved}]},
    )
    assert response.status_code == 201
    body = response.get_json()
    assert body["status"] == "pending"
    assert body["total"] == "36.98"
    assert len(body["lines"]) == 2
    with db_session:
        assert Book[emma].stock == 4
        assert Book[beloved].stock == 7


def test_place_order_with_insufficient_stock_is_409_and_changes_nothing(client):
    sula = book_id("9781400033430")
    emma = book_id("9780141439587")
    with db_session:
        orders_before = Order.select().count()
    response = client.post(
        "/api/orders",
        json={"customer_email": "quinn@example.com", "items": [{"book_id": emma, "quantity": 1}, {"book_id": sula, "quantity": 2}]},
    )
    assert response.status_code == 409
    assert "only 0 left" in response.get_json()["error"]
    with db_session:
        assert Order.select().count() == orders_before
        assert Book[emma].stock == 6


def test_place_order_with_unknown_book_is_404(client):
    response = client.post("/api/orders", json={"customer_email": "quinn@example.com", "items": [{"book_id": 9999}]})
    assert response.status_code == 404


def test_place_order_with_no_items_is_400(client):
    response = client.post("/api/orders", json={"customer_email": "quinn@example.com", "items": []})
    assert response.status_code == 400


def test_place_order_with_bad_email_is_400(client):
    emma = book_id("9780141439587")
    response = client.post("/api/orders", json={"customer_email": "quinn", "items": [{"book_id": emma}]})
    assert response.status_code == 400


def test_get_order_returns_lines(client):
    body = client.get("/api/orders/3").get_json()
    assert body["customer_email"] == "hannah.r@example.com"
    assert body["total"] == "46.98"
    assert {line["quantity"] for line in body["lines"]} == {1, 2}


def test_cancel_pending_order_restores_stock(client):
    kafka = book_id("9781400079278")
    response = client.post("/api/orders/8/cancel")
    assert response.status_code == 200
    assert response.get_json()["status"] == "cancelled"
    with db_session:
        assert Book[kafka].stock == 7


def test_cancel_paid_order_is_409(client):
    response = client.post("/api/orders/1/cancel")
    assert response.status_code == 409
    assert "not pending" in response.get_json()["error"]
