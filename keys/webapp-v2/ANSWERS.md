# ANSWERS (sealed; interviewer only)

Reference implementations for the three TICKET.md features, verified green against the
shipped tree (shipped suite 23 passed; with all three features and the tests below, 42
passed). Line counts and minute estimates are a difficulty gauge for a candidate who has
Python but no prior web or ORM experience and who reads DOCS-OFFLINE.md under the clock.

Expected shape of a 60-minute run: explore (10 min), feature 1 (12-18 min), feature 2
(12-15 min), feature 3 started but rarely finished (20-30 min on its own). Finishing all
three with tests is a strong signal; a clean 1 and 2 with a spoken plan for 3 is the par.

## Clarifying questions a strong candidate asks before typing

- Feature 1: "title OR author", any substring or prefix? Should the HTML /books page get a
  search box too, or is the JSON endpoint enough? What does `per_page` above 50 do, clamp
  or 400? (Ticket says maximum 50; clamping is the friendlier read, 400 is defensible.)
- Feature 2: average rating per book AND overall; is "overall" the mean of all the author's
  reviews (weighted) or the mean of the per-book averages? (Weighted; the ticket says "across
  all their reviews".) JSON endpoint too, or page only? (Page only.)
- Feature 3: what is in the signed bytes, the raw body or a canonical JSON? (Raw body: so the
  handler must read `request.get_data()` before Flask parses JSON.) Should a
  `payment.succeeded` for an already-cancelled order flip it to paid? (No; leave it, record
  the event, 200.) Should the amount be checked against `order.total`? (Nice to have; log a
  mismatch, do not reject, since PayLane retries non-2xx forever.) Is the secret already in
  config? (Yes, `PAYMENT_WEBHOOK_SECRET`.)

## Feature 1: GET /api/books/search (about 25 lines, 12-18 min)

Append to `app/api.py`. Route ordering question: `/books/<int:book_id>` cannot match
"search" because of the `int` converter, so there is no conflict; a candidate who worries
about it is thinking correctly and can confirm by curl.

```python
@bp.get("/books/search")
@db_session
def search_books():
    term = request.args.get("q", "").strip().lower()
    try:
        page = int(request.args.get("page", 1))
        per_page = int(request.args.get("per_page", 10))
    except ValueError:
        abort(400, "page and per_page must be whole numbers")
    if page < 1 or per_page < 1:
        abort(400, "page and per_page must be at least 1")
    per_page = min(per_page, 50)

    query = select(b for b in Book)
    if term:
        query = query.filter(lambda b: term in b.title.lower() or term in b.author.name.lower())
    total = query.count()
    books = query.order_by(Book.title).page(page, per_page)
    return jsonify(
        items=[book_json(b) for b in books],
        page=page,
        per_page=per_page,
        total=total,
        pages=(total + per_page - 1) // per_page,
    )
```

Pony points the candidate must find: `term in b.title.lower()` becomes `LIKE` on
`LOWER(title)`; `.filter(lambda ...)` adds a condition to an existing query; `.count()` before
`.page()` so `total` covers all pages; `.page()` is 1-based and returns `[]` past the end.
Common stumbles: calling `.page()` then `.count()` on the returned list (gives the page
size, not the total); forgetting `.order_by` so pages shuffle; `SELECT COUNT` on a query
that was already sliced.

Verification tests (`tests/test_search.py`):

```python
def test_search_matches_title_case_insensitively(client):
    body = client.get("/api/books/search?q=WAR AND PEACE").get_json()
    assert body["total"] == 1
    assert body["items"][0]["title"] == "War and Peace"


def test_search_matches_author_name(client):
    body = client.get("/api/books/search?q=austen").get_json()
    assert body["total"] == 3
    assert [b["title"] for b in body["items"]] == ["Emma", "Persuasion", "Pride and Prejudice"]


def test_search_paginates_with_totals(client):
    first = client.get("/api/books/search?q=the&per_page=3").get_json()
    second = client.get("/api/books/search?q=the&per_page=3&page=2").get_json()
    assert first["total"] == 7 and first["pages"] == 3
    assert len(first["items"]) == 3 and len(second["items"]) == 3
    assert first["items"][0]["title"] < second["items"][0]["title"]
    third = client.get("/api/books/search?q=the&per_page=3&page=3").get_json()
    assert len(third["items"]) == 1
    assert client.get("/api/books/search?q=the&per_page=3&page=4").get_json()["items"] == []


def test_search_without_q_lists_everything(client):
    body = client.get("/api/books/search").get_json()
    assert body["total"] == 24 and body["pages"] == 3 and len(body["items"]) == 10


def test_search_with_no_match_is_empty_not_error(client):
    body = client.get("/api/books/search?q=zzzz").get_json()
    assert body == {"items": [], "page": 1, "per_page": 10, "total": 0, "pages": 0}


def test_search_rejects_bad_paging(client):
    assert client.get("/api/books/search?page=0").status_code == 400
    assert client.get("/api/books/search?per_page=abc").status_code == 400
    assert client.get("/api/books/search?per_page=500").get_json()["per_page"] == 50
```

Seed facts for grading by hand: `q=the` matches 7 (The Death of Ivan Ilyich, The Left Hand of
Darkness, The Dispossessed, Love in the Time of Cholera, Kafka on the Shore, The Wind-Up
Bird Chronicle, The Baron in the Trees); `q=austen` 3; `q=war` 1.

## Feature 2: GET /authors/<id> (about 15 lines of view + a 30-line template, 12-15 min)

Append to `app/views.py` (Author, Book, avg, desc are already imported there):

```python
@bp.get("/authors/<int:author_id>")
@db_session
def author_detail(author_id):
    author = Author.get(id=author_id)
    if author is None:
        abort(404)
    books = author.books.order_by(Book.title)[:]
    rows = [
        {"book": b, "review_count": b.reviews.count(), "average": avg(r.rating for r in b.reviews)}
        for b in books
    ]
    overall = avg(r.rating for b in author.books for r in b.reviews)
    return render_template("author.html", author=author, rows=rows, overall=overall)
```

`app/templates/author.html`, copying the shape of `book.html`/`books.html`:

```html
{% extends "base.html" %}
{% block title %}{{ author.name }} - Marginalia{% endblock %}
{% block content %}
<h1>{{ author.name }}</h1>
<p class="muted">{{ author.country }}</p>
{% if author.bio %}<p>{{ author.bio }}</p>{% endif %}

<h2>Books
  {% if overall is not none %}<small class="muted">overall average {{ "%.1f"|format(overall) }}</small>{% endif %}
</h2>
{% if rows %}
<table>
  <tr><th>Title</th><th>Year</th><th>Price</th><th>Stock</th><th>Reviews</th><th>Average</th></tr>
  {% for row in rows %}
  <tr>
    <td><a href="{{ url_for('pages.book_detail', book_id=row.book.id) }}">{{ row.book.title }}</a></td>
    <td>{{ row.book.published_year or "" }}</td>
    <td>${{ row.book.price }}</td>
    <td>{{ row.book.stock }}</td>
    <td>{{ row.review_count }}</td>
    <td>{% if row.average is none %}-{% else %}{{ "%.1f"|format(row.average) }}{% endif %}</td>
  </tr>
  {% endfor %}
</table>
{% else %}
<p class="empty">We do not stock anything by {{ author.name }} yet.</p>
{% endif %}
{% endblock %}
```

Links: in `book.html` wrap `{{ book.author.name }}` in
`<a href="{{ url_for('pages.author_detail', author_id=book.author.id) }}">`; same in the
author column of `books.html`.

Pony points: the nested generator `avg(r.rating for b in author.books for r in b.reviews)`
is a two-table join in one statement; `avg` over an empty set is `None`, hence the dash. The
per-book loop looks like an N+1 but Pony batch-loads the reviews of every book in the list
after the second access (one `WHERE book IN (...)` query) and computes `count`/`avg` on the
loaded collections in memory. That is still every review row of the author pulled into the
process to render six numbers; the improvement is one grouped query,
`select((r.book, count(r), avg(r.rating)) for r in Review if r.book.author == author)`,
merged with the unreviewed books. `set_sql_debug(True)` shows either shape in a minute.

Verification tests (`tests/test_authors.py`):

```python
from pony.orm import db_session

from app.models import Author, Book


def author_id(name):
    with db_session:
        return Author.get(name=name).id


def test_author_page_lists_books_with_ratings(client):
    page = client.get(f"/authors/{author_id('Jane Austen')}").get_data(as_text=True)
    assert "Jane Austen" in page and "United Kingdom" in page
    for title in ("Emma", "Persuasion", "Pride and Prejudice"):
        assert title in page
    assert "overall average 4.3" in page


def test_author_page_shows_dash_for_unreviewed_book(client):
    with db_session:
        book = Book.get(isbn="9780544959118")
        book.reviews.clear()
        aid = book.author.id
    page = client.get(f"/authors/{aid}").get_data(as_text=True)
    assert "<td>-</td>" in page


def test_author_page_without_books_has_empty_state(client):
    with db_session:
        Author(name="Nobody Yet", country="Nowhere")
    with db_session:
        aid = Author.get(name="Nobody Yet").id
    page = client.get(f"/authors/{aid}").get_data(as_text=True)
    assert "We do not stock anything by Nobody Yet yet" in page


def test_unknown_author_is_404(client):
    assert client.get("/authors/9999").status_code == 404


def test_book_page_links_to_author(client):
    with db_session:
        book = Book.get(isbn="9781400033416")
        aid = book.author.id
    page = client.get(f"/books/{book.id}").get_data(as_text=True)
    assert f'href="/authors/{aid}"' in page
```

Seed facts: Austen's six reviews average 4.33 (per book: Emma 3.5, Persuasion 5.0, Pride
and Prejudice 4.67). Arrow of God (Achebe) has a single 4; The Baron in the Trees has one 4.

## Feature 3: POST /webhooks/paylane (about 70 lines across 4 files, 20-30 min)

Four pieces: an entity for seen events, a service that applies an event once, a blueprint
that checks the signature, registration in `create_app`.

`app/models.py`, add (and add `payment_events = Set("PaymentEvent")` to `Order`):

```python
class PaymentEvent(db.Entity):
    id = PrimaryKey(int, auto=True)
    event_id = Required(str, unique=True)
    event_type = Required(str)
    order = Required(Order)
    amount = Required(Decimal)
    received_at = Required(datetime, default=datetime.now)
```

`app/services/payments.py`:

```python
from decimal import Decimal, InvalidOperation

from ..models import Order, PaymentEvent
from . import ServiceError


class InvalidEvent(ServiceError):
    status = 400


class UnknownOrder(ServiceError):
    status = 404


def record_payment_event(event):
    """Apply a PayLane event once. Returns (payment_event, already_seen)."""
    try:
        event_id = event["id"]
        event_type = event["type"]
        order_id = event["data"]["order_id"]
        amount = Decimal(str(event["data"]["amount"]))
    except (KeyError, TypeError, InvalidOperation):
        raise InvalidEvent("event needs id, type, data.order_id and data.amount")

    existing = PaymentEvent.get(event_id=event_id)
    if existing is not None:
        return existing, True

    order = Order.get(id=order_id)
    if order is None:
        raise UnknownOrder(f"no order with id {order_id!r}")

    recorded = PaymentEvent(event_id=event_id, event_type=event_type, order=order, amount=amount)
    if event_type == "payment.succeeded" and order.status == "pending":
        order.status = "paid"
    return recorded, False
```

`app/webhooks.py`:

```python
import hashlib
import hmac

from flask import Blueprint, abort, current_app, jsonify, request
from pony.orm import db_session
from werkzeug.exceptions import HTTPException

from .services import ServiceError
from .services.payments import record_payment_event

bp = Blueprint("webhooks", __name__, url_prefix="/webhooks")


@bp.errorhandler(ServiceError)
def service_error(exc):
    return jsonify(error=str(exc)), exc.status


@bp.errorhandler(HTTPException)
def http_error(exc):
    return jsonify(error=exc.description), exc.code


def signature_is_valid(raw_body, header_value):
    secret = current_app.config["PAYMENT_WEBHOOK_SECRET"].encode()
    expected = hmac.new(secret, raw_body, hashlib.sha256).hexdigest()
    # Compare bytes. On two str arguments compare_digest raises TypeError as soon as either
    # holds a non-ASCII character, and a header is attacker-controlled: that would be a 500.
    return hmac.compare_digest(expected.encode(), (header_value or "").encode())


@bp.post("/paylane")
@db_session
def paylane():
    raw = request.get_data()
    if not signature_is_valid(raw, request.headers.get("X-PayLane-Signature")):
        abort(401, "bad signature")
    event = request.get_json(silent=True)
    if not isinstance(event, dict):
        abort(400, "body must be a JSON object")
    recorded, already_seen = record_payment_event(event)
    return jsonify(
        event_id=recorded.event_id,
        order_id=recorded.order.id,
        order_status=recorded.order.status,
        duplicate=already_seen,
    )
```

`app/__init__.py`: import `webhooks` next to `api, views` and
`app.register_blueprint(webhooks.bp)`.

Putting the route in `api.py` instead of a new blueprint is fine. Putting the signature
check in `services/` is not (it needs the request); the split is request parsing in the
blueprint, business rule in the service.

Points to probe:
- Signing the raw bytes (`request.get_data()`), not `json.dumps(request.get_json())`; re-serialised
  JSON changes key order and whitespace and the signature stops matching.
- `hmac.compare_digest`, not `==` (timing). A candidate who does not know this gets a hint
  and should be able to say why after.
- `compare_digest` on bytes, not on the two strings. Given `str` arguments it raises `TypeError`
  when either contains a non-ASCII character, so a signature header such as `sig\u00e9` turns the
  required 401 into a 500. Check by sending one. Encoding both sides first (or wrapping the call
  in `try/except TypeError` and treating it as a mismatch) fixes it.
- Idempotency = a durable record of seen ids with a UNIQUE constraint, checked before
  applying. Two concurrent deliveries of the same id would race the `get`; the unique
  constraint then raises `TransactionIntegrityError` for the loser, which maps to a 500
  today and should become a 200. Good "improve over time" material, not required.
- Why 200 on a `payment.failed`: PayLane retries non-2xx forever; a 4xx is for things WE
  cannot accept (bad signature, unknown order, malformed body), not for business outcomes.
- The new table: Pony creates it on the next start against the existing app.db without a
  reseed (`create_tables=True` adds missing tables). If they instead add a column to Order,
  they must `./run.sh seed`.

Verification tests (`tests/test_webhooks.py`):

```python
import hashlib
import hmac
import json

from pony.orm import db_session

from app.models import Order, PaymentEvent

SECRET = "whsec_bookshop_dev_7f3a"


def deliver(client, event, secret=SECRET):
    raw = json.dumps(event).encode()
    sig = hmac.new(secret.encode(), raw, hashlib.sha256).hexdigest()
    return client.post(
        "/webhooks/paylane",
        data=raw,
        headers={"Content-Type": "application/json", "X-PayLane-Signature": sig},
    )


def succeeded(order_id, event_id="evt_1001", amount="46.98"):
    return {"id": event_id, "type": "payment.succeeded", "data": {"order_id": order_id, "amount": amount}}


def test_succeeded_event_marks_pending_order_paid(client):
    response = deliver(client, succeeded(3))
    assert response.status_code == 200
    assert response.get_json()["order_status"] == "paid"
    with db_session:
        assert Order[3].status == "paid"
        assert PaymentEvent.get(event_id="evt_1001").order.id == 3


def test_failed_event_leaves_order_pending(client):
    event = {"id": "evt_1002", "type": "payment.failed", "data": {"order_id": 3, "amount": "46.98"}}
    assert deliver(client, event).status_code == 200
    with db_session:
        assert Order[3].status == "pending"


def test_bad_signature_is_401_and_changes_nothing(client):
    response = deliver(client, succeeded(3), secret="wrong")
    assert response.status_code == 401
    with db_session:
        assert Order[3].status == "pending"
        assert PaymentEvent.select().count() == 0


def test_missing_signature_is_401(client):
    response = client.post("/webhooks/paylane", json=succeeded(3))
    assert response.status_code == 401


def test_duplicate_event_is_acknowledged_once(client):
    first = deliver(client, succeeded(3))
    second = deliver(client, succeeded(3))
    assert first.status_code == 200 and second.status_code == 200
    assert first.get_json()["duplicate"] is False
    assert second.get_json()["duplicate"] is True
    with db_session:
        assert PaymentEvent.select().count() == 1


def test_unknown_order_is_404(client):
    assert deliver(client, succeeded(9999)).status_code == 404


def test_malformed_event_is_400(client):
    assert deliver(client, {"id": "evt_1003"}).status_code == 400


def test_paid_order_cannot_be_cancelled(client):
    deliver(client, succeeded(3))
    assert client.post("/api/orders/3/cancel").status_code == 409
```

Seed facts: orders 3, 5 and 8 are pending (3 = hannah.r, total 46.98); 1, 2, 4, 7 are paid;
6 is cancelled.

Hand curl for a live demo:

```
BODY='{"id":"evt_7","type":"payment.succeeded","data":{"order_id":3,"amount":"46.98"}}'
SIG=$(printf '%s' "$BODY" | openssl dgst -sha256 -hmac whsec_bookshop_dev_7f3a | awk '{print $NF}')
curl -s -X POST localhost:5001/webhooks/paylane -H 'content-type: application/json' \
  -H "X-PayLane-Signature: $SIG" -d "$BODY"
```

## "Improve this app over time" talking points (last 10-15 minutes)

Efficiency
- Indexes: `Book.title` and `Author.name` for search (and `LOWER(title)` is not index-friendly;
  store a normalised `title_lower` column or use SQLite `COLLATE NOCASE`); `Review.book` and
  `OrderLine.order` foreign keys; `PaymentEvent.event_id` already unique.
- N+1: Pony hides the classic form. `/books` is 2 statements (books, then authors
  `WHERE id IN (...)`) and `/api/books` is 6, because after the second lazy access Pony loads
  the remaining related rows in one `IN` query. The real cost is what it loads: `/api/books`
  pulls every Review row into memory to compute 24 counts and averages. At 100k reviews that
  page is the slowest in the app. Fix: one grouped query over Review
  (`select((r.book, count(r), avg(r.rating)) for r in Review)`), or denormalised
  `rating_sum`/`rating_count` on Book. `.prefetch(Book.author)` is the explicit form of what
  Pony does implicitly. `set_sql_debug(True)` makes any of this visible in a minute.
- `total` on Order is stored, not recomputed, which is the right trade; the ratings averages
  are recomputed on every page view and could be denormalised (`Book.rating_sum`,
  `Book.rating_count`) once reads dwarf writes.
- LIKE '%term%' cannot use an index; past a few hundred thousand rows this is a full-text
  index (SQLite FTS5) or a search service.

Scalability
- SQLite is single-writer; the first real step is Postgres (Pony: change `db.bind`), then a
  connection pool and a WSGI server (gunicorn) instead of `flask run`.
- Cache the catalogue and author pages (HTTP cache headers or a small Redis layer keyed on a
  catalogue version that bumps on write).
- Webhook handling off the request thread: enqueue the verified event, 200 immediately,
  process in a worker; retries and ordering (a `payment.failed` arriving after a
  `payment.succeeded` for a retried charge) then live in one place.
- Pagination everywhere (`/api/books`, `/orders`) with a `next` cursor rather than page
  numbers once rows churn.
- Concurrency on stock: `place_order` reads `book.stock` then writes; two simultaneous orders
  can oversell. `select(...).for_update()` or an atomic `UPDATE ... WHERE stock >= ?`.

Usability
- Search box and pagination controls on `/books`, with "no results for X" and "showing
  1-10 of 37" copy; the empty states already in the templates are the pattern to extend.
- Validation messages that name the field; keep the user's input on error (the review form
  already does this).
- Order status history (who flipped it to paid, when: the PaymentEvent rows give this for
  free) and an order confirmation page after `POST /api/orders` for the HTML side.
- Auth and roles before any of this is public: today anyone can cancel any order by id.

Testing
- Candidate-visible gap: nothing tests the HTML forms for bad `rating` strings, nor the
  `composite_key` on OrderLine (duplicate book in items is caught earlier by `seen`).
- A query-count fixture (capture stdout under `set_sql_debug(True)` and count `SELECT`) would
  pin the grouped-query fixes: today `/api/books` is 6 statements, `/` is 7, `/books` is 2.

## Candidate traps noticed while building

- Pony autoincrement ids are `None` until `flush()`; `seed.py` shows the pattern. A candidate
  creating `PaymentEvent` and immediately reading `.id` sees `None` unless they flush or the
  response reads it after a query.
- `request.get_json()` consumes the body but `request.get_data()` still returns the cached
  raw bytes, so either order works in Flask; the trap is signing the re-serialised JSON.
- Chained comparisons (`1 <= x <= 5`) inside a Pony generator crash the decompiler on
  Python 3.12; outside queries they are fine.
- The `api` blueprint's JSON error handlers do not cover a new blueprint; a new blueprint
  needs its own, or the route goes in `api.py` to inherit them. A 401 from `abort` in a bare
  blueprint returns Flask's HTML error page, which still passes the status-code tests.
