# Gatekeeper

A small event-ticketing web app: venues host events, attendees buy tickets, and a seat is
freed when a ticket is cancelled. Flask for routing and templates, peewee for the ORM,
SQLite on disk.

## Run

```
./run.sh serve        # http://127.0.0.1:5001  (seeds app.db on first run)
./run.sh test         # whole suite
./run.sh test -k api  # subset
./run.sh rebuild-db   # drop and reseed app.db after a model change; your code is untouched
./run.sh reset        # WIPES your edits: restores the original app/ and tests/, reseeds app.db
```

The first `./run.sh` call creates `.venv` (Python 3.10 or newer) and installs `requirements.txt`.
To rebuild the sample database by hand: `.venv/bin/python seed.py`
(Windows: `.venv\Scripts\python seed.py`). Event dates in the sample data are shifted so
they sit the same distance from today whenever the database is built.

## Layout

```
app/
  __init__.py      create_app(): config, database path, mail client, blueprints
  db.py            the shared SqliteDatabase and create_tables()
  models.py        Venue, Event, Attendee, Ticket
  views.py         HTML pages (Jinja templates in app/templates/) and the `when` date filter
  api.py           JSON endpoints under /api
  mailer.py        outbound email client (stub; never touches the network)
  services/
    tickets.py     tickets_sold(), seats_remaining()
seed.py            builds app.db with sample venues, events, attendees, tickets
tests/             pytest suite; conftest.py has the app/client fixtures and a buy() helper
```

Data model: a `Venue` has a `capacity`. An `Event` belongs to one venue and inherits its
capacity. A `Ticket` links one `Attendee` to one `Event`; its `status` is `confirmed` or
`cancelled`, and only confirmed tickets occupy a seat. An attendee may hold several tickets
for the same event.

## HTML pages

| Method | Path                 | What it shows                                    |
|--------|----------------------|--------------------------------------------------|
| GET    | `/`                  | Upcoming events (table) and past events (list)   |
| GET    | `/events/<id>`       | One event: venue, time, price, seats sold/left   |
| GET    | `/venues`            | All venues                                       |
| GET    | `/venues/<id>`       | One venue and the events booked there            |

Dates on the pages go through the `when` template filter defined in `app/views.py`, for example
`{{ event.starts_at|when("%b %-d, %Y") }}`. Use it instead of calling `strftime` in a template:
`%-d` and `%-I` (day and hour with no leading zero) are not understood by `strftime` on Windows.

## JSON endpoints

| Method | Path                       | Notes                                              |
|--------|----------------------------|----------------------------------------------------|
| GET    | `/api/events`              | All events with venue, `sold`, `remaining`. `?upcoming=1` filters to future events. |
| GET    | `/api/events/<id>`         | One event, same shape. 404 `{"error": ...}` if unknown. |
| GET    | `/api/venues`              | All venues.                                        |
| POST   | `/api/venues`              | Body `{"name", "city", "capacity"}`. 201 with the record, 400 on bad input. |
| GET    | `/api/attendees/<id>`      | One attendee and every ticket they hold.           |

Example:

```
curl -s http://127.0.0.1:5001/api/events/1
curl -s -X POST http://127.0.0.1:5001/api/venues \
  -H 'content-type: application/json' \
  -d '{"name": "Barn", "city": "Concord, MA", "capacity": 10}'
```

## Tests

Each test gets its own SQLite file under pytest's `tmp_path`, so tests never touch
`app.db` and can run in any order. See `tests/conftest.py` for the `app`, `client`,
`venue`, `event` and `past_event` fixtures and the `buy()` helper.

## Email

`app.mailer.MailClient` is the outbound email client. The app builds one at startup as
`app.mailer` (reach it from a request via `current_app.mailer`). Config keys:
`MAIL_FAILURE_RATE` (0.0 to 1.0, default 0.0) and `MAIL_SEED` (makes the failure sequence
repeatable). `client.fail_next(n)` forces the next `n` sends to raise `MailSendError`.
Successful sends land in `client.outbox`.

## Running by hand (any OS)

`run.sh` is a thin wrapper around the commands below. Use them directly on Windows
(PowerShell), or anywhere `./run.sh` is not available. Python 3.10 or newer.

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
py -3 -m venv .venv                           # or: python -m venv .venv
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
