from datetime import datetime
from decimal import Decimal

from pony.orm import Database, Optional, PrimaryKey, Required, Set, composite_key

db = Database()


class Author(db.Entity):
    id = PrimaryKey(int, auto=True)
    name = Required(str)
    country = Optional(str)
    bio = Optional(str)
    books = Set("Book")


class Book(db.Entity):
    id = PrimaryKey(int, auto=True)
    title = Required(str)
    isbn = Required(str, unique=True)
    price = Required(Decimal)
    published_year = Optional(int)
    stock = Required(int, default=0)
    author = Required(Author)
    reviews = Set("Review")
    lines = Set("OrderLine")


class Review(db.Entity):
    id = PrimaryKey(int, auto=True)
    book = Required(Book)
    reviewer = Required(str)
    rating = Required(int)
    body = Optional(str)
    created_at = Required(datetime, default=datetime.now)


class Order(db.Entity):
    id = PrimaryKey(int, auto=True)
    customer_email = Required(str)
    status = Required(str, default="pending")
    total = Required(Decimal, default=Decimal("0"))
    created_at = Required(datetime, default=datetime.now)
    lines = Set("OrderLine")


class OrderLine(db.Entity):
    id = PrimaryKey(int, auto=True)
    order = Required(Order)
    book = Required(Book)
    quantity = Required(int)
    unit_price = Required(Decimal)
    composite_key(order, book)


ORDER_STATUSES = ("pending", "paid", "cancelled")


def init_db(filename):
    """Bind the database once per process. Pony refuses a second bind."""
    if db.provider is None:
        db.bind(provider="sqlite", filename=filename, create_db=True)
        db.generate_mapping(create_tables=True)
