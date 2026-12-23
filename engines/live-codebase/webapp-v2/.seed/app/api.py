from flask import Blueprint, abort, jsonify, request
from pony.orm import avg, db_session, select
from werkzeug.exceptions import HTTPException

from .models import Book, Order
from .services import ServiceError
from .services.orders import cancel_order, place_order
from .services.reviews import add_review

bp = Blueprint("api", __name__, url_prefix="/api")


@bp.errorhandler(ServiceError)
def service_error(exc):
    return jsonify(error=str(exc)), exc.status


@bp.errorhandler(HTTPException)
def http_error(exc):
    return jsonify(error=exc.description), exc.code


def book_json(book):
    return {
        "id": book.id,
        "title": book.title,
        "isbn": book.isbn,
        "price": str(book.price),
        "published_year": book.published_year,
        "stock": book.stock,
        "author": {"id": book.author.id, "name": book.author.name},
        "review_count": book.reviews.count(),
        "average_rating": avg(r.rating for r in book.reviews),
    }


def order_json(order):
    return {
        "id": order.id,
        "customer_email": order.customer_email,
        "status": order.status,
        "total": str(order.total),
        "created_at": order.created_at.isoformat(timespec="seconds"),
        "lines": [
            {
                "book_id": line.book.id,
                "title": line.book.title,
                "quantity": line.quantity,
                "unit_price": str(line.unit_price),
            }
            for line in order.lines
        ],
    }


def json_body():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        abort(400, "request body must be a JSON object")
    return data


@bp.get("/books")
@db_session
def list_books():
    books = select(b for b in Book).order_by(Book.title)[:]
    return jsonify([book_json(b) for b in books])


@bp.get("/books/<int:book_id>")
@db_session
def get_book(book_id):
    book = Book.get(id=book_id)
    if book is None:
        abort(404, f"no book with id {book_id}")
    return jsonify(book_json(book))


@bp.post("/books/<int:book_id>/reviews")
@db_session
def create_review(book_id):
    book = Book.get(id=book_id)
    if book is None:
        abort(404, f"no book with id {book_id}")
    data = json_body()
    review = add_review(book, data.get("reviewer"), data.get("rating"), data.get("body"))
    return jsonify(id=review.id, rating=review.rating, reviewer=review.reviewer), 201


@bp.get("/orders/<int:order_id>")
@db_session
def get_order(order_id):
    order = Order.get(id=order_id)
    if order is None:
        abort(404, f"no order with id {order_id}")
    return jsonify(order_json(order))


@bp.post("/orders")
@db_session
def create_order():
    data = json_body()
    order = place_order(data.get("customer_email"), data.get("items") or [])
    return jsonify(order_json(order)), 201


@bp.post("/orders/<int:order_id>/cancel")
@db_session
def cancel(order_id):
    order = Order.get(id=order_id)
    if order is None:
        abort(404, f"no order with id {order_id}")
    cancel_order(order)
    return jsonify(order_json(order))
