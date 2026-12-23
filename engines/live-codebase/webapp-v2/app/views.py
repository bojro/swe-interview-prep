from flask import Blueprint, abort, flash, redirect, render_template, request, url_for
from pony.orm import avg, db_session, desc, select

from .models import Author, Book, Order, Review
from .services.reviews import InvalidReview, add_review

bp = Blueprint("pages", __name__)


@bp.get("/")
@db_session
def index():
    stats = {
        "books": Book.select().count(),
        "authors": Author.select().count(),
        "reviews": Review.select().count(),
        "orders": Order.select().count(),
    }
    latest_reviews = Review.select().order_by(desc(Review.created_at))[:5]
    low_stock = select(b for b in Book if b.stock <= 3).order_by(Book.stock)[:]
    return render_template("index.html", stats=stats, latest_reviews=latest_reviews, low_stock=low_stock)


@bp.get("/books")
@db_session
def book_list():
    books = select(b for b in Book).order_by(Book.title)[:]
    return render_template("books.html", books=books)


@bp.get("/books/<int:book_id>")
@db_session
def book_detail(book_id):
    book = Book.get(id=book_id)
    if book is None:
        abort(404)
    return render_template("book.html", **book_page_context(book))


@bp.post("/books/<int:book_id>/reviews")
@db_session
def post_review(book_id):
    book = Book.get(id=book_id)
    if book is None:
        abort(404)
    form = request.form
    try:
        rating = int(form.get("rating", ""))
    except ValueError:
        rating = 0
    try:
        add_review(book, form.get("reviewer"), rating, form.get("body"))
    except InvalidReview as exc:
        return render_template("book.html", error=str(exc), form=form, **book_page_context(book)), 400
    flash("Thanks, your review is up.")
    return redirect(url_for("pages.book_detail", book_id=book.id))


def book_page_context(book):
    reviews = book.reviews.select().order_by(desc(Review.created_at))[:]
    average = avg(r.rating for r in book.reviews)
    return {"book": book, "reviews": reviews, "average": average}


@bp.get("/orders")
@db_session
def order_list():
    orders = Order.select().order_by(desc(Order.created_at))[:]
    return render_template("orders.html", orders=orders)


@bp.get("/orders/<int:order_id>")
@db_session
def order_detail(order_id):
    order = Order.get(id=order_id)
    if order is None:
        abort(404)
    lines = order.lines.select().order_by(lambda l: l.book.title)[:]
    return render_template("order.html", order=order, lines=lines)
