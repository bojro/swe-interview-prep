from decimal import Decimal

from pony.orm import flush

from ..models import Book, Order, OrderLine
from . import ServiceError


class InvalidOrder(ServiceError):
    status = 400


class UnknownBook(ServiceError):
    status = 404


class InsufficientStock(ServiceError):
    status = 409


class OrderNotCancellable(ServiceError):
    status = 409


def place_order(customer_email, items):
    """Create an order from [{"book_id": int, "quantity": int}, ...].

    Stock is deducted per line. Any failure raises and the surrounding
    db_session rolls the whole order back, so there are no partial orders.
    """
    email = (customer_email or "").strip()
    if "@" not in email:
        raise InvalidOrder("customer_email must be an email address")
    if not items:
        raise InvalidOrder("an order needs at least one item")

    order = Order(customer_email=email)
    seen = set()
    for item in items:
        book_id = item.get("book_id")
        book = Book.get(id=book_id)
        if book is None:
            raise UnknownBook(f"no book with id {book_id!r}")
        if book.id in seen:
            raise InvalidOrder(f"book {book.id} appears twice; merge the quantities")
        seen.add(book.id)

        quantity = item.get("quantity", 1)
        if not isinstance(quantity, int) or quantity < 1:
            raise InvalidOrder("quantity must be a positive whole number")
        if book.stock < quantity:
            raise InsufficientStock(f"only {book.stock} left of '{book.title}'")

        book.stock -= quantity
        OrderLine(order=order, book=book, quantity=quantity, unit_price=book.price)

    order.total = sum((line.quantity * line.unit_price for line in order.lines), Decimal("0"))
    flush()
    return order


def cancel_order(order):
    """Put the stock back and mark the order cancelled. Only pending orders qualify."""
    if order.status != "pending":
        raise OrderNotCancellable(f"order {order.id} is {order.status}, not pending")
    for line in order.lines:
        line.book.stock += line.quantity
    order.status = "cancelled"
    return order
