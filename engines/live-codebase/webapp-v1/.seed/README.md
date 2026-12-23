# Pegboard

A small tool-lending desk for a neighbourhood workshop: members borrow tools, every loan
has a due date, and a tool is off the shelf until it comes back. Flask for routing and
templates, Flask-SQLAlchemy (SQLAlchemy 2) for the ORM, SQLite on disk.

## Run

```
./run.sh serve        # http://127.0.0.1:5050  (builds app.db on first run)
./run.sh test         # whole suite
./run.sh test -k api  # subset
./run.sh rebuild-db   # empty and refill app.db after a model change; your code is untouched
./run.sh reset        # WIPES your edits: restores every file the round came with, rebuilds app.db
```

The first `./run.sh` call creates `.venv` (Python 3.11 or newer) and installs `requirements.txt`.
`./run.sh rebuild-db` is safe while the server is running: it drops and recreates the tables
inside `app.db` instead of deleting the file, and the server sees the result on its next
request. To do the same by hand: `.venv/bin/python seed.py`
(Windows: `.venv\Scripts\python seed.py`). The dates in the sample data are written as
"days before today", so the same loans are overdue whenever the database is built.

## Layout

```
app/
  __init__.py      create_app(): config, database path, blueprints, the "day" template filter
  db.py            the shared Flask-SQLAlchemy handle, db
  models.py        Member, Tool, Loan
  views.py         HTML pages and the two form posts (Jinja templates in app/templates/)
  api.py           JSON endpoints under /api
  services/
    lending.py     the lending rules: current_loan(), open_loans(), checkout(), check_in()
seed.py            fills app.db with sample members, tools and loans
tests/             pytest suite; conftest.py has the fixtures and three helpers
```

Data model: a `Tool` has a `tag` (the label stuck on it), a `category` and a `loan_days`
period. A `Loan` links one `Member` to one `Tool`, with the day it was borrowed, the day it
is due and the day it came back. `returned_on` is empty while the tool is still out. A
member may have at most three tools out at once.

## HTML pages

| Method | Path                   | What it does                                              |
|--------|------------------------|-----------------------------------------------------------|
| GET    | `/`                    | Every tool with its status: on the shelf, out, or overdue |
| GET    | `/tools/<id>`          | One tool: who has it, a lend or return form, loan history |
| POST   | `/tools/<id>/borrow`   | Form field `member_id`. Lends the tool, then redirects back to the tool page |
| POST   | `/loans/<id>/return`   | Marks the loan returned, then redirects back to the tool page |
| GET    | `/members`             | Every member and how many tools they have out             |

The two POST routes never render a page themselves. They store a one-line message with
`flash()` and redirect, and `base.html` shows the message on the next page.

## JSON endpoints

| Method | Path                  | Notes                                                        |
|--------|-----------------------|--------------------------------------------------------------|
| GET    | `/api/tools`          | All tools with `available` and `due_on`. `?available=1` keeps only tools on the shelf. |
| GET    | `/api/members/<id>`   | One member and the loans they still have out. 404 `{"error": ...}` if unknown. |
| POST   | `/api/loans`          | Body `{"tool_id", "member_id"}`. 201 with the loan, 400 on bad input, 404 if either id is unknown, 409 if the rules refuse the loan. |

Example:

```
curl -s http://127.0.0.1:5050/api/members/3
curl -s -X POST http://127.0.0.1:5050/api/loans \
  -H 'content-type: application/json' \
  -d '{"tool_id": 4, "member_id": 8}'
```

## Tests

Each test gets its own SQLite file under pytest's `tmp_path`, so tests never touch
`app.db` and can run in any order. See `tests/conftest.py` for the `app`, `client`,
`member`, `drill` and `plane` fixtures and the `add_member()`, `add_tool()` and `lend()`
helpers. `lend()` writes a loan row dated in the past without going through the lending
rules, which is how the tests set up overdue and returned loans.

## Changing a model

The tables in `app.db` are created from the models once, when the database is built.
Editing a model does not change a table that already exists, so after adding or changing
a column run `./run.sh rebuild-db` (and put any new sample values in `seed.py`). The tests
build a fresh database every time, so they pick up model changes without that step.

## Running by hand (any OS)

`run.sh` is a thin wrapper around the commands below. Use them directly on Windows
(PowerShell), or anywhere `./run.sh` is not available. Python 3.11 or newer.

macOS / Linux:

```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m pytest -q                 # tests
.venv/bin/python seed.py                       # build or rebuild app.db
.venv/bin/python -m flask --app app run --debug --port 5050   # serve
```

Windows (PowerShell):

```
py -3 -m venv .venv                           # or: python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m pytest -q
.venv\Scripts\python seed.py
.venv\Scripts\python -m flask --app app run --debug --port 5050
```

Reset to the original state. This puts every file the round came with back as it was, so
your edits to them are lost. Files you created yourself outside `app/` and `tests/` are
left alone:

```
# macOS / Linux
rm -rf app tests .pytest_cache && cp -R .seed/. . && .venv/bin/python seed.py
# Windows (PowerShell)
Remove-Item -Recurse -Force app, tests, .pytest_cache -ErrorAction SilentlyContinue
Copy-Item -Recurse -Force .seed\* .; .venv\Scripts\python seed.py
```
