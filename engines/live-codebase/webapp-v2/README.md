# Marginalia Books

A small bookshop web app: a catalogue of books and authors, customer reviews, and orders.
Flask serves both HTML pages (Jinja templates) and a JSON API; data lives in a SQLite file
through the Pony ORM.

## Run

```
./run.sh test              # whole suite
./run.sh test -k orders    # subset
./run.sh serve             # seeds app.db if missing, serves http://127.0.0.1:5001
./run.sh rebuild-db        # drop and reseed app.db after a model change; your code is untouched
                           # (./run.sh seed is the same thing)
./run.sh reset             # WIPES your edits: restores the original app/ and tests/, reseeds app.db
```

The first `./run.sh` call creates `.venv` (Python 3.10 to 3.14; the Pony ORM does not support newer versions yet) and installs `requirements.txt`.

## Layout

```
app/__init__.py        create_app(): config, database binding, blueprints
app/models.py          Pony entities: Author, Book, Review, Order, OrderLine
app/views.py           HTML pages (blueprint "pages")
app/api.py             JSON endpoints under /api (blueprint "api")
app/services/          orders.py (place/cancel) and reviews.py (validation); routes stay thin
app/templates/         Jinja templates, base.html holds the nav and styles
seed.py                sample data; populate() is shared with the tests
tests/                 pytest, in-memory SQLite, fresh tables and seed rows per test
```

## Pages

| Method | Path                       | What it does                                   |
|--------|----------------------------|------------------------------------------------|
| GET    | /                          | counts, latest reviews, low-stock list         |
| GET    | /books                     | catalogue table                                |
| GET    | /books/<id>                | book detail, reviews, average rating, review form |
| POST   | /books/<id>/reviews        | form submit; re-renders with a message on bad input |
| GET    | /orders                    | order list                                     |
| GET    | /orders/<id>               | order lines and total                          |

## JSON API

| Method | Path                       | Body / result                                              |
|--------|----------------------------|------------------------------------------------------------|
| GET    | /api/books                 | all books, sorted by title                                 |
| GET    | /api/books/<id>            | one book with author, review_count, average_rating         |
| POST   | /api/books/<id>/reviews    | `{"reviewer", "rating" (1-5), "body"}` -> 201              |
| GET    | /api/orders/<id>           | order with lines                                           |
| POST   | /api/orders                | `{"customer_email", "items": [{"book_id", "quantity"}]}` -> 201 |
| POST   | /api/orders/<id>/cancel    | pending -> cancelled, restores stock                       |

Errors come back as `{"error": "..."}`. Service errors carry their own status
(`InvalidOrder` 400, `UnknownBook` 404, `InsufficientStock` 409, `OrderNotCancellable` 409).
Order statuses: `pending`, `paid`, `cancelled`.

Try it:

```
curl -s localhost:5001/api/books/9
curl -s -X POST localhost:5001/api/orders -H 'content-type: application/json' \
  -d '{"customer_email": "you@example.com", "items": [{"book_id": 2, "quantity": 1}]}'
```

## Config

Set in `create_app()`: `DATABASE` (path to the SQLite file), `SECRET_KEY` (flash messages),
`PAYMENT_WEBHOOK_SECRET` (shared secret for the payments provider). Tests override `DATABASE`
to `:memory:`.

## Working with the ORM

Every route and the seed script run inside a Pony `db_session`: reads are cached for the
session, writes are committed when it exits without an exception, and any exception rolls
everything back. `DOCS-OFFLINE.md` is a short excerpt of the Pony calls used in this codebase.

Changing `models.py`: Pony creates missing tables on startup but never alters existing ones.
After adding or changing a column, run `./run.sh seed` to rebuild `app.db`. The tests build
their tables fresh each run and need nothing.

To see the SQL a page runs, add `from pony.orm import set_sql_debug; set_sql_debug(True)`
in `create_app()`.

## Running by hand (any OS)

`run.sh` is a thin wrapper around the commands below. Use them directly on Windows
(PowerShell), or anywhere `./run.sh` is not available. Python 3.10 to 3.14 only: the Pony ORM does not
support newer versions yet. If `python3` is newer, name an older one, for example `python3.12 -m venv .venv`.

macOS / Linux:

```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m pytest -q                 # tests
.venv/bin/python seed.py                       # build app.db (delete app.db first to rebuild)
.venv/bin/python -m flask --app app run --debug --port 5001   # serve
```

Windows (PowerShell):

```
py -3.13 -m venv .venv                           # or py -3.12; with no py launcher: python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m pytest -q
.venv\Scripts\python seed.py
.venv\Scripts\python -m flask --app app run --debug --port 5001
```

Reset to the original state. This puts every file the round came with back as it was, so your edits to them are lost. Files you created yourself outside `app/` and `tests/` are left alone:

```
# macOS / Linux
rm -rf app tests app.db .pytest_cache && cp -R .seed/. . && .venv/bin/python seed.py
# Windows (PowerShell)
Remove-Item -Recurse -Force app, tests, app.db, .pytest_cache -ErrorAction SilentlyContinue
Copy-Item -Recurse -Force .seed\* .; .venv\Scripts\python seed.py
```
