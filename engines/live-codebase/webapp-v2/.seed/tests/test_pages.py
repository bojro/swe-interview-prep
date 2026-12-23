from pony.orm import db_session

from app.models import Book, Review


def test_home_page_shows_catalogue_counts(client):
    page = client.get("/").get_data(as_text=True)
    assert "24 books by 8 authors" in page
    assert "Running low" in page


def test_books_page_lists_every_seeded_title(client):
    page = client.get("/books").get_data(as_text=True)
    assert "Pride and Prejudice" in page
    assert "If on a winter&#39;s night a traveler" in page
    assert page.count("<tr>") == 25  # header row plus 24 books


def test_book_page_shows_reviews_and_average(client):
    with db_session:
        book = Book.get(isbn="9780141439518")
    page = client.get(f"/books/{book.id}").get_data(as_text=True)
    assert "Pride and Prejudice" in page
    assert "average 4.7 from 3" in page
    assert "Mara Levin" in page


def test_book_page_without_reviews_shows_empty_state(client):
    with db_session:
        book = Book.get(isbn="9780544959118")
        book.reviews.clear()
    page = client.get(f"/books/{book.id}").get_data(as_text=True)
    assert "No reviews yet" in page


def test_unknown_book_page_is_404(client):
    assert client.get("/books/9999").status_code == 404


def test_review_form_creates_review_and_redirects(client):
    with db_session:
        book = Book.get(isbn="9780141439587")
        before = book.reviews.count()
    response = client.post(
        f"/books/{book.id}/reviews",
        data={"reviewer": "Quinn Park", "rating": "4", "body": "Read it twice."},
    )
    assert response.status_code == 302
    assert response.headers["Location"].endswith(f"/books/{book.id}")
    with db_session:
        assert Book[book.id].reviews.count() == before + 1
        assert Review.get(reviewer="Quinn Park").body == "Read it twice."


def test_review_form_rejects_missing_name(client):
    with db_session:
        book = Book.get(isbn="9780141439587")
    response = client.post(f"/books/{book.id}/reviews", data={"reviewer": "", "rating": "4"})
    assert response.status_code == 400
    assert "reviewer name is required" in response.get_data(as_text=True)


def test_orders_page_lists_seeded_orders(client):
    page = client.get("/orders").get_data(as_text=True)
    assert "mara@example.com" in page
    assert "cancelled" in page


def test_order_page_shows_lines_and_total(client):
    page = client.get("/orders/3").get_data(as_text=True)
    assert "One Hundred Years of Solitude" in page
    assert "$46.98" in page
