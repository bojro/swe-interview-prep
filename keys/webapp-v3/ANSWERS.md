# ANSWERS (sealed): reference implementations and talking points

Interviewer-only. The shipped tree contains none of this. Every snippet below was applied to a
copy of the shipped tree and run: shipped suite 20 passed; with all three features and the 17
tests below (7 + 5 + 5), 37 passed.

Size of each feature as a difficulty gauge (app code only, excluding tests):
feature 1 ~65 lines across a new service module + one route (hardest: validation, transaction,
get-or-create, 409 path); feature 2 ~77 lines (group-by query, template, CSV response; mostly
mechanical once the query is right); feature 3 ~42 lines (retry loop + route; easiest, but the
test design is the point). A strong candidate does 1 and 2 well in ~40 minutes and talks through
3; finishing all three with tests in 60 minutes is unlikely and not expected.

Where things hide that the candidate must find: `Ticket.status` (cancelled seats are free, so
counts must filter on `confirmed`; `tickets_sold()` already does); `Attendee.email` is
`unique=True` (so a duplicate `create()` raises `IntegrityError`, which motivates get-or-create);
`app.mailer` is built in `create_app()` and reachable as `current_app.mailer`; the test helper
`buy()` in `conftest.py` and the `event` fixture (capacity 5, 10 days out) and `past_event`.

---

## Feature 1: capacity-aware purchase, `POST /api/events/<id>/tickets`

Clarifying questions a strong candidate asks first: is capacity per venue or per event (per
venue, inherited); do cancelled tickets free the seat (yes, see `tickets_sold`); match email
case-insensitively (yes, normalise to lower + strip); what if the same person buys twice (fine,
they hold several tickets); should past events be purchasable (no, 409).

Reference: a service function that owns the "all or nothing" rule, and a thin route that owns
HTTP validation. Putting the capacity check and the creates inside one `db.atomic()` is the
answer to "two sales at the same time": SQLite serialises writers, so the read of
`seats_remaining` and the inserts cannot interleave with another request's.

`app/services/purchase.py` (new):

```python
from datetime import datetime

from app.db import db
from app.models import Attendee, Ticket
from app.services.tickets import seats_remaining


class PurchaseError(Exception):
    def __init__(self, message, status=400):
        super().__init__(message)
        self.message = message
        self.status = status


def purchase_tickets(event, name, email, quantity):
    """Create `quantity` confirmed tickets for the attendee, or none at all."""
    if event.starts_at < datetime.now():
        raise PurchaseError("this event has already happened", 409)
    with db.atomic():
        remaining = seats_remaining(event)
        if quantity > remaining:
            raise PurchaseError(
                "only %d seat%s left" % (remaining, "" if remaining == 1 else "s"), 409
            )
        attendee = Attendee.get_or_none(Attendee.email == email)
        if attendee is None:
            attendee = Attendee.create(name=name, email=email)
        tickets = [Ticket.create(event=event, attendee=attendee) for _ in range(quantity)]
    return attendee, tickets
```

`app/api.py` additions (import `PurchaseError, purchase_tickets` from `app.services.purchase`):

```python
@api.post("/events/<int:event_id>/tickets")
def buy_tickets(event_id):
    event = Event.get_or_none(Event.id == event_id)
    if event is None:
        return jsonify({"error": "event not found"}), 404
    body = request.get_json(silent=True) or {}
    name = (body.get("name") or "").strip()
    email = (body.get("email") or "").strip().lower()
    quantity = body.get("quantity")
    if not name or not email:
        return jsonify({"error": "name and email are required"}), 400
    if not isinstance(quantity, int) or isinstance(quantity, bool) or quantity < 1:
        return jsonify({"error": "quantity must be a whole number of at least 1"}), 400
    try:
        attendee, tickets = purchase_tickets(event, name, email, quantity)
    except PurchaseError as e:
        return jsonify({"error": e.message}), e.status
    return (
        jsonify(
            {
                "attendee": attendee.to_dict(),
                "tickets": [t.to_dict() for t in tickets],
                "remaining": seats_remaining(event),
            }
        ),
        201,
    )
```

Common slips to probe: forgetting `isinstance(quantity, bool)` (`True` is an int in Python);
checking capacity outside the transaction; creating the attendee before the capacity check (then
a 409 leaves a stray attendee row); comparing `quantity > capacity` instead of `> remaining`;
returning 400 for "sold out" (it is a conflict with current state, 409 reads better; either is
defensible if said out loud); `get_or_create` with `defaults={"name": name}` is also fine.

Verification tests (`tests/test_purchase.py`, 7): success + remaining count; reuses attendee by
email ignoring case/whitespace; not enough seats -> 409, nothing created (ticket count unchanged
AND no attendee row); exactly-the-remaining-seats succeeds then one more is refused; past event
refused; bad input (blank name, blank email, quantity 0, "2", 1.5, `true`, non-JSON body) -> 400;
unknown event 404.

```python
from app.models import Attendee, Ticket
from conftest import buy


def post(client, event_id, **body):
    return client.post("/api/events/%d/tickets" % event_id, json=body)


def test_purchase_creates_tickets_and_reports_remaining(client, event):
    resp = post(client, event.id, name="Maya Chen", email="maya@example.com", quantity=2)
    assert resp.status_code == 201
    data = resp.get_json()
    assert data["attendee"]["email"] == "maya@example.com"
    assert len(data["tickets"]) == 2
    assert all(t["event_id"] == event.id and t["status"] == "confirmed" for t in data["tickets"])
    assert data["remaining"] == 3
    assert Ticket.select().count() == 2


def test_purchase_reuses_attendee_matched_by_email(client, event):
    buy(event, "Maya Chen", "maya@example.com")
    resp = post(client, event.id, name="Maya C.", email="  MAYA@Example.com ", quantity=1)
    assert resp.status_code == 201
    assert Attendee.select().count() == 1
    maya = Attendee.get(Attendee.email == "maya@example.com")
    assert resp.get_json()["attendee"]["id"] == maya.id
    assert maya.tickets.count() == 2


def test_purchase_with_too_few_seats_left_creates_nothing(client, event):
    for i in range(3):
        buy(event, "Person %d" % i, "p%d@example.com" % i)
    resp = post(client, event.id, name="New Buyer", email="new@example.com", quantity=3)
    assert resp.status_code == 409
    assert "2 seats left" in resp.get_json()["error"]
    assert Ticket.select().count() == 3
    assert Attendee.get_or_none(Attendee.email == "new@example.com") is None


def test_purchase_of_exactly_the_remaining_seats_succeeds_then_event_is_full(client, event):
    buy(event, "Early Bird", "early@example.com")
    resp = post(client, event.id, name="Group Booker", email="group@example.com", quantity=4)
    assert resp.status_code == 201
    assert resp.get_json()["remaining"] == 0
    again = post(client, event.id, name="Late Comer", email="late@example.com", quantity=1)
    assert again.status_code == 409
    assert "0 seats left" in again.get_json()["error"]
    assert Ticket.select().count() == 5


def test_purchase_for_a_past_event_is_refused(client, past_event):
    resp = post(client, past_event.id, name="Maya Chen", email="maya@example.com", quantity=1)
    assert resp.status_code == 409
    assert Ticket.select().count() == 0


def test_purchase_rejects_bad_input(client, event):
    good = {"name": "Maya Chen", "email": "maya@example.com", "quantity": 1}
    bad_changes = (
        {"name": "   "},
        {"email": ""},
        {"quantity": 0},
        {"quantity": "2"},
        {"quantity": 1.5},
        {"quantity": True},
    )
    for change in bad_changes:
        resp = post(client, event.id, **dict(good, **change))
        assert resp.status_code == 400, change
        assert resp.get_json()["error"]
    resp = client.post(
        "/api/events/%d/tickets" % event.id, data="not json", content_type="text/plain"
    )
    assert resp.status_code == 400
    assert Ticket.select().count() == 0
    assert Attendee.select().count() == 0


def test_purchase_for_unknown_event_returns_404(client):
    resp = post(client, 9999, name="Maya Chen", email="maya@example.com", quantity=1)
    assert resp.status_code == 404
    assert resp.get_json() == {"error": "event not found"}
```

---

## Feature 2: guest list view + CSV, `GET /events/<id>/attendees[.csv]`

The whole feature is one query. Everything else is plumbing.

`app/services/attendees.py` (new):

```python
from peewee import fn

from app.models import Attendee, Ticket


def guest_list(event):
    """Attendees holding at least one confirmed ticket for the event, sorted by name.

    Each row carries `ticket_count` and `first_purchase` as extra attributes.
    """
    return (
        Attendee.select(
            Attendee,
            fn.COUNT(Ticket.id).alias("ticket_count"),
            fn.MIN(Ticket.purchased_at).alias("first_purchase"),
        )
        .join(Ticket)
        .where((Ticket.event == event) & (Ticket.status == Ticket.CONFIRMED))
        .group_by(Attendee)
        .order_by(Attendee.name)
    )
```

peewee converts the `MIN(purchased_at)` aggregate back to a `datetime` because the function
wraps a `DateTimeField`; the alias becomes an attribute on each `Attendee` row.

`app/views.py` additions (imports: `csv`, `io`, `re`, `Response` from flask, `guest_list` from
`app.services.attendees`):

```python
@views.get("/events/<int:event_id>/attendees")
def event_attendees(event_id):
    event = Event.get_or_none(Event.id == event_id)
    if event is None:
        abort(404)
    return render_template("events/attendees.html", event=event, rows=guest_list(event))


@views.get("/events/<int:event_id>/attendees.csv")
def event_attendees_csv(event_id):
    event = Event.get_or_none(Event.id == event_id)
    if event is None:
        abort(404)
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["name", "email", "tickets", "first_purchase"])
    for a in guest_list(event):
        writer.writerow([a.name, a.email, a.ticket_count, a.first_purchase])
    slug = re.sub(r"[^a-z0-9]+", "-", event.title.lower()).strip("-")
    return Response(
        buf.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": 'attachment; filename="%s-attendees.csv"' % slug},
    )
```

`app/templates/events/attendees.html` (new):

```html
{% extends "base.html" %}
{% block title %}Guest list: {{ event.title }}{% endblock %}
{% block content %}
<h1>Guest list</h1>
<p>
  <a href="{{ url_for('views.event_detail', event_id=event.id) }}">{{ event.title }}</a>
  &middot; {{ event.starts_at|when("%a %b %-d, %Y %-I:%M %p") }}
  &middot; <a href="{{ url_for('views.event_attendees_csv', event_id=event.id) }}">Download CSV</a>
</p>
{% if rows %}
<table>
  <tr><th>Name</th><th>Email</th><th>Tickets</th><th>First purchase</th></tr>
  {% for a in rows %}
  <tr>
    <td>{{ a.name }}</td>
    <td>{{ a.email }}</td>
    <td>{{ a.ticket_count }}</td>
    <td>{{ a.first_purchase|when("%b %-d, %Y") }}</td>
  </tr>
  {% endfor %}
</table>
{% else %}
<p class="muted">No one has a ticket yet.</p>
{% endif %}
{% endblock %}
```

Plus one line on `events/detail.html` linking to the guest list:
`<p><a href="{{ url_for('views.event_attendees', event_id=event.id) }}">Guest list</a></p>`.

The dates use the app's own `when` template filter (`app/views.py`), as the shipped templates do.
A candidate who writes `.strftime("%b %-d, %Y")` in the template gets the same page on macOS and
Linux and an error on Windows, because `%-d` is not a standard strftime code; worth one question.

Common slips: iterating `event.tickets` and building a dict in Python (works, but is the N+1 /
"do it in the database" conversation); forgetting the `status == confirmed` filter; joining
`Ticket -> Attendee` and grouping by `Ticket.attendee` (also works, but then the row is a Ticket
and the template reads `t.attendee.name`, one query per row); sorting in Python after the fact;
no `Content-Disposition`; writing CSV by string concatenation (commas in names).

Verification tests (`tests/test_attendees.py`, 5): grouped + sorted + per-attendee count;
cancelled excluded (attendee with only cancelled tickets absent); empty state text; 404 on both
routes; CSV header + rows + mimetype + filename.

```python
import csv
import io
from datetime import datetime

from app.services.attendees import guest_list
from conftest import buy


def test_guest_list_shows_each_attendee_once_sorted_by_name_with_ticket_count(client, event):
    buy(event, "Zoe Park", "zoe@example.com")
    buy(event, "Adam Reyes", "adam@example.com")
    buy(event, "Adam Reyes", "adam@example.com")
    rows = list(guest_list(event))
    assert [(a.name, a.ticket_count) for a in rows] == [("Adam Reyes", 2), ("Zoe Park", 1)]
    assert all(isinstance(a.first_purchase, datetime) for a in rows)

    resp = client.get("/events/%d/attendees" % event.id)
    assert resp.status_code == 200
    html = resp.get_data(as_text=True)
    assert html.count("adam@example.com") == 1
    assert html.index("Adam Reyes") < html.index("Zoe Park")
    assert 'href="/events/%d"' % event.id in html


def test_guest_list_excludes_cancelled_tickets(client, event):
    buy(event, "Maya Chen", "maya@example.com")
    buy(event, "Maya Chen", "maya@example.com", status="cancelled")
    buy(event, "Luis Ortega", "luis@example.com", status="cancelled")
    assert [(a.name, a.ticket_count) for a in guest_list(event)] == [("Maya Chen", 1)]
    html = client.get("/events/%d/attendees" % event.id).get_data(as_text=True)
    assert "Maya Chen" in html
    assert "Luis Ortega" not in html


def test_guest_list_with_no_attendees_shows_empty_state(client, event):
    resp = client.get("/events/%d/attendees" % event.id)
    assert resp.status_code == 200
    html = resp.get_data(as_text=True)
    assert "No one has a ticket yet." in html
    assert "<table>" not in html


def test_guest_list_for_unknown_event_returns_404(client):
    assert client.get("/events/9999/attendees").status_code == 404
    assert client.get("/events/9999/attendees.csv").status_code == 404


def test_guest_list_csv_download(client, event):
    buy(event, "Zoe Park", "zoe@example.com")
    buy(event, "Reyes, Adam", "adam@example.com")  # a comma in a name must survive
    buy(event, "Reyes, Adam", "adam@example.com")
    buy(event, "Gone Person", "gone@example.com", status="cancelled")
    resp = client.get("/events/%d/attendees.csv" % event.id)
    assert resp.status_code == 200
    assert resp.mimetype == "text/csv"
    assert 'filename="spring-recital-attendees.csv"' in resp.headers["Content-Disposition"]
    rows = list(csv.reader(io.StringIO(resp.get_data(as_text=True))))
    assert rows[0] == ["name", "email", "tickets", "first_purchase"]
    assert [r[:3] for r in rows[1:]] == [
        ["Reyes, Adam", "adam@example.com", "2"],
        ["Zoe Park", "zoe@example.com", "1"],
    ]
    assert all(r[3] for r in rows[1:])
```

---

## Feature 3: reminder emails with retry, `POST /api/events/<id>/reminders`

Reuses `guest_list()` from feature 2 so "one email per attendee" falls out of the group-by. If
the candidate did not do feature 2, a `Ticket.select(Ticket.attendee).distinct()` or a set of
emails in Python is fine.

`app/services/reminders.py` (new):

```python
from app.mailer import MailSendError
from app.services.attendees import guest_list

MAX_ATTEMPTS = 3


def send_with_retry(mailer, to, subject, body, attempts=MAX_ATTEMPTS):
    """Try mailer.send up to `attempts` times. Returns True on success."""
    for _ in range(attempts):
        try:
            mailer.send(to, subject, body)
            return True
        except MailSendError:
            continue
    return False


def send_reminders(event, mailer):
    """Email every attendee with a confirmed ticket. Returns (sent_count, failed_emails)."""
    subject = "Reminder: %s" % event.title
    body = "See you at %s, %s on %s." % (
        event.venue.name,
        event.venue.city,
        event.starts_at.strftime("%A %B %d at %I:%M %p"),
    )
    sent = 0
    failed = []
    for attendee in guest_list(event):
        if send_with_retry(mailer, attendee.email, subject, body):
            sent += 1
        else:
            failed.append(attendee.email)
    return sent, failed
```

`app/api.py` additions (import `current_app` from flask, `send_reminders` from
`app.services.reminders`):

```python
@api.post("/events/<int:event_id>/reminders")
def email_reminders(event_id):
    event = Event.get_or_none(Event.id == event_id)
    if event is None:
        return jsonify({"error": "event not found"}), 404
    sent, failed = send_reminders(event, current_app.mailer)
    return jsonify({"sent": sent, "failed": failed})
```

How the stub enables deterministic tests: `app.mailer.fail_next(n)` forces exactly the next `n`
`send()` calls to raise, and `app.mailer.attempts` counts calls. So "succeeds after a failed
attempt" is `fail_next(1)` then assert `attempts == 2` and one message in `outbox`; "fails every
attempt" is `fail_next(3)` with one attendee, or `fail_next(3)` with two attendees to show the
first lands in `failed` and the second still gets sent. `MAIL_FAILURE_RATE` + `MAIL_SEED` exist
for a demo under `./run.sh serve` (set them in `create_app` config), not for tests.

Common slips: catching `Exception` instead of `MailSendError`; retrying forever; counting a
retried success as failed; sending one email per ticket; building the body inside the loop
(harmless but a smell); not surfacing which addresses failed; `time.sleep` backoff inside a
request handler (mention it, do not do it synchronously).

Verification tests (`tests/test_reminders.py`, 5): each confirmed attendee once (cancelled
excluded, duplicate tickets collapsed, subject/body content); success after one forced failure
(`attempts == 2`); an address failing all 3 attempts lands in `failed` while the next one is
sent (`attempts == 4`); no attendees -> zero sends; `send_with_retry` stops at 3.

```python
from app.mailer import MailClient
from app.services.reminders import MAX_ATTEMPTS, send_with_retry
from conftest import buy


def remind(client, event_id):
    return client.post("/api/events/%d/reminders" % event_id)


def test_reminders_go_once_to_each_attendee_with_a_confirmed_ticket(app, client, event):
    buy(event, "Maya Chen", "maya@example.com")
    buy(event, "Maya Chen", "maya@example.com")
    buy(event, "Luis Ortega", "luis@example.com")
    buy(event, "Gone Person", "gone@example.com", status="cancelled")
    resp = remind(client, event.id)
    assert resp.status_code == 200
    assert resp.get_json() == {"sent": 2, "failed": []}
    assert sorted(m["to"] for m in app.mailer.outbox) == ["luis@example.com", "maya@example.com"]
    message = app.mailer.outbox[0]
    assert "Spring Recital" in message["subject"]
    assert "Town Hall" in message["body"]
    assert event.starts_at.strftime("%I:%M %p") in message["body"]


def test_reminder_that_fails_once_is_retried_and_counts_as_sent(app, client, event):
    buy(event, "Maya Chen", "maya@example.com")
    app.mailer.fail_next(1)
    resp = remind(client, event.id)
    assert resp.get_json() == {"sent": 1, "failed": []}
    assert app.mailer.attempts == 2
    assert len(app.mailer.outbox) == 1


def test_address_that_fails_every_attempt_is_reported_and_the_rest_still_go(app, client, event):
    buy(event, "Adam Reyes", "adam@example.com")  # first by name, so he takes the three forced failures
    buy(event, "Zoe Park", "zoe@example.com")
    app.mailer.fail_next(3)
    resp = remind(client, event.id)
    assert resp.status_code == 200
    assert resp.get_json() == {"sent": 1, "failed": ["adam@example.com"]}
    assert app.mailer.attempts == 4
    assert [m["to"] for m in app.mailer.outbox] == ["zoe@example.com"]


def test_reminders_for_an_event_with_no_confirmed_attendees_send_nothing(app, client, event):
    buy(event, "Gone Person", "gone@example.com", status="cancelled")
    resp = remind(client, event.id)
    assert resp.status_code == 200
    assert resp.get_json() == {"sent": 0, "failed": []}
    assert app.mailer.attempts == 0


def test_send_with_retry_gives_up_after_three_attempts():
    mailer = MailClient()
    mailer.fail_next(10)
    assert send_with_retry(mailer, "a@example.com", "s", "b") is False
    assert mailer.attempts == MAX_ATTEMPTS == 3
    assert mailer.outbox == []
```

---

## "How would you improve this over time" (last 10-15 minutes)

Efficiency
- Indexes: `ticket(event_id, status)` (every capacity check and guest list filters on both),
  `ticket(attendee_id)`, `attendee(email)` (already unique, so indexed), `event(starts_at)` for
  the upcoming filter. In peewee: `class Meta: indexes = ((("event", "status"), False),)`.
- N+1 today: `list_events` calls `tickets_sold()` and `seats_remaining()` per event (two
  COUNT queries each, 12 events = 24 extra queries). Fix with one grouped query
  (`Event.select(Event, Venue, fn.COUNT(Ticket.id)).join(Venue).switch(Event).join(Ticket,
  JOIN.LEFT_OUTER, on=(...confirmed...)).group_by(Event, Venue)`) or a cached `sold_count`
  column on Event maintained in the purchase transaction.
- `index()` filters upcoming vs past in Python after fetching every event; push it into two
  queries once the table is large.

Scalability
- Concurrency: the `atomic()` check-then-insert is correct on SQLite because of its single-writer
  lock. On Postgres with many workers, two transactions can both read `remaining == 1` and both
  insert; the fix is `SELECT ... FOR UPDATE` on the event row (or venue row) at the top of the
  transaction, or a `sold_count` column with an atomic `UPDATE ... WHERE sold_count + n <=
  capacity` and checking rows affected.
- Idempotency for purchase: a client retry after a timeout buys twice. Accept an
  `Idempotency-Key` header, store it with the ticket batch, return the stored response on replay.
- Reminders synchronously inside a request will time out at a few hundred attendees with a slow
  provider: enqueue a job (Celery / RQ / a `reminder_job` table polled by a worker), send in
  batches, persist per-recipient status so a crashed job resumes, and add exponential backoff
  with jitter between attempts instead of immediate retry. Make the endpoint return 202 with a
  job id and add `GET /jobs/<id>`.
- Pagination on `/api/events` and the guest list (`.paginate(page, 50)`, `?page=` param, total
  count in the response). Stream the CSV with a generator for very large events.
- Caching: `remaining` per event is read far more than written; cache it (or the derived column)
  and invalidate in the purchase transaction.
- Provider rate limits and dedup: the mail provider likely wants a message id for idempotent
  resend; log sends to a `sent_email` table keyed by (event, attendee, kind) so re-running the
  endpoint does not re-spam everyone.

Usability
- Validation messages that say which field and why; a 409 that includes `remaining` as a number
  not only prose, so the UI can offer "buy 4 instead".
- Empty states on every list (done on index and guest list; venues page lacks one).
- A purchase form on the event page (the ticket says the button comes later); show the buyer a
  confirmation page listing their tickets.
- Guest list: search by name/email, show cancelled tickets with a toggle, "check-in" checkbox
  per attendee for the door staff.
- Reminder result page: show failed addresses with a "retry these" button rather than raw JSON.
- Time zones: `starts_at` is naive local time; store UTC and render in the venue's zone.

Questions to expect from the interviewer and short answers
- "What happens on POST /api/venues?" blueprint `api` -> `create_venue` -> `request.get_json`
  -> validation -> `Venue.create` (INSERT inside peewee's autocommit) -> `jsonify(..., 201)`;
  `before_request` opened the connection, `teardown_request` closes it.
- "Why 409 not 400 for sold out?" The request is well-formed; it conflicts with current state.
- "Why a service module?" The rule (all-or-nothing, capacity) is reused by the future HTML form
  and testable without HTTP.
- "Why `fail_next` rather than a random failure rate in tests?" Determinism; the assertion is on
  exact attempt counts.
