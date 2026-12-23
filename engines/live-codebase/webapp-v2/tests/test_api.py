from pony.orm import db_session

from app.models import Book


def test_list_books_returns_all_seeded_books_sorted_by_title(client):
    body = client.get("/api/books").get_json()
    assert len(body) == 24
    assert body[0]["title"] == "A Wizard of Earthsea"
    assert body[0]["author"]["name"] == "Ursula K. Le Guin"


def test_get_book_includes_price_and_rating_summary(client):
    with db_session:
        book_id = Book.get(isbn="9780547773742").id
    body = client.get(f"/api/books/{book_id}").get_json()
    assert body["price"] == "12.99"
    assert body["review_count"] == 3
    assert abs(body["average_rating"] - 4.67) < 0.01


def test_get_unknown_book_returns_json_404(client):
    response = client.get("/api/books/9999")
    assert response.status_code == 404
    assert response.get_json() == {"error": "no book with id 9999"}


def test_create_review_with_json(client):
    with db_session:
        book_id = Book.get(isbn="9780385014809").id
    response = client.post(
        f"/api/books/{book_id}/reviews",
        json={"reviewer": "Quinn Park", "rating": 5, "body": "Ezeulu haunts me."},
    )
    assert response.status_code == 201
    assert response.get_json()["rating"] == 5
    assert client.get(f"/api/books/{book_id}").get_json()["review_count"] == 2


def test_create_review_with_rating_out_of_range_is_400(client):
    with db_session:
        book_id = Book.get(isbn="9780385014809").id
    response = client.post(f"/api/books/{book_id}/reviews", json={"reviewer": "Quinn Park", "rating": 6})
    assert response.status_code == 400
    assert "1 to 5" in response.get_json()["error"]


def test_create_review_with_non_json_body_is_400(client):
    with db_session:
        book_id = Book.get(isbn="9780385014809").id
    response = client.post(f"/api/books/{book_id}/reviews", data="rating=5")
    assert response.status_code == 400
