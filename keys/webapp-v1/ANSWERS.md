# KEY (sealed): webapp-v1, the tool lending desk

Interviewer-only. The shipped tree in `engines/live-codebase/webapp-v1` contains none of this.
Every snippet below was applied to the shipped tree and run. Shipped suite: 20 passed. With
feature 1 and its tests: 24 passed. With features 1 and 2: 28 passed. With all three: 34 passed.
The feature 3 tests were also run before the feature 3 code existed: 4 of the 6 fail, which is
what "write the test first" should look like.

## Round facts

- App: "Pegboard", a tool lending desk. Flask 3.1, Flask-SQLAlchemy 3.1 on SQLAlchemy 2.0, SQLite.
- Address: http://127.0.0.1:5050. Python 3.11 or newer.
- Before the clock: `./run.sh reset`, `./run.sh test` (20 passed), `./run.sh serve` in a second
  terminal.
- `./run.sh rebuild-db` works while the server is running. The candidate needs it in feature 2.
- This file is the `ANSWERS.md` that `INTERVIEWER-B.md` refers to. Hand over `TICKET.md`
  from this folder at minute 12, complete and word for word.
- Where the script says "[page]", use the tool page (`/tools/<id>`). It has the only two forms.
- The build window is 0:12 to 0:45, 33 minutes. Finishing all three features is not expected.

The sample data, so you can answer "what should I see": 8 members, 14 tools in four categories
(hand, power, garden, measuring), 24 loans. Eight tools are out. Three loans are overdue: the
Tile cutter (Tobias Okonjo, 6 days), the Cordless drill (Ines Varga, 3 days) and the Hand plane
(Deshawn Pruitt, 2 days). The Laser measure is due today and is not overdue. Marta Lindahl has
three tools out and is at the limit. The Pry bar has never been borrowed. Colm Brannigan once
returned the Tile cutter three days late and has nothing out now. All dates move with the day
the database is built, so these numbers hold on any day right after a rebuild.

## Phase 1: what the candidate should discover (0:02 to 0:12)

Structure they should be able to say back by 0:12:

- `app/__init__.py` has `create_app()`: config, `db.init_app(app)`, two blueprints (`views` at
  the root, `api` under `/api`), and the `day` template filter.
- `app/db.py` holds the one Flask-SQLAlchemy handle, `db`. `app/models.py` has three models:
  `Member`, `Tool`, `Loan`. A loan links one member to one tool.
- `app/views.py` renders pages and handles the two form posts. `app/api.py` returns JSON.
  Both call the same functions in `app/services/lending.py`, which is where the rules live.
- `seed.py` builds the sample data. `tests/conftest.py` has the fixtures and helpers.

Things that are easy to misread. A strong candidate finds most of the first six unprompted:

1. There is no "available" or "status" column on `Tool`. A tool is out when it has a loan whose
   `returned_on` is empty. `current_loan(tool)` is the one place that decides it.
2. `due_on` is worked out once, in `checkout()`, from `tool.loan_days`, and stored. Changing a
   tool's `loan_days` later does not move loans that already exist.
3. `Loan.is_overdue` is strict: `due_on < today`. Due today is not overdue. It is a Python
   property, so it cannot go inside a query's `where()` (SQLAlchemy raises `ArgumentError`).
4. The three-tool limit counts open loans only (`open_loans(member)`), not history.
5. The service functions commit. The routes never call `db.session.commit()` themselves.
6. The two page POST routes always answer with a redirect, also when the loan is refused. The
   reason travels in a `flash()` message with the category "error". The API uses real status
   codes instead: 400, 404, 409.
7. Pages use `db.get_or_404(...)` (HTML 404). The API uses `db.session.get(...)` and returns
   `{"error": ...}` with 404.
8. `tool.loans` comes back newest first because the relationship has an `order_by`.
9. `lend()` in `tests/conftest.py` writes a loan row directly and skips the rules on purpose.
   It is how tests create overdue and returned loans.
10. In tests, a request made with `client` shares its database session with the test function,
    because the `app` fixture keeps one app context open. The fixture also rolls the session
    back at the end of every request, as the real server does. So after `client.post(...)` a
    test can assert on the object it already holds (`loan.returned_on`), and what it sees is
    what was really committed.

Expected answers to the flow question asked at about 0:08:

- "Walk me through what happens when I submit the form on the tool page." The browser POSTs
  `member_id` to `/tools/<id>/borrow`. Flask routes it to `borrow_tool` in `app/views.py`. That
  loads the tool with `db.get_or_404`, reads `request.form.get("member_id", type=int)`, loads
  the member with `db.session.get`, and calls `checkout(tool, member)` in the service.
  `checkout` runs two queries (is the tool out, how many loans does the member have open),
  builds a `Loan` with `due_on = today + tool.loan_days`, adds it and commits, which is the
  INSERT. Back in the view: `flash(...)`, then `redirect` to the tool page (302). The browser
  GETs `/tools/<id>`, `tool_detail` runs, `tools/detail.html` renders inside `base.html`, and
  `base.html` prints the flashed message. If the rules refuse, `checkout` raises
  `LendingError`, the view flashes the message as an error and redirects the same way, and
  nothing is written.
- "Where would a new route go, and what else would you touch?" JSON: a function in
  `app/api.py` on the `api` blueprint (the `/api` prefix is added in `create_app`). A page: a
  function in `app/views.py` plus a template under `app/templates/`. A rule: the service. Then
  a test, and the README table. A new route on an existing blueprint needs no registration.
- "What's the ORM here, and how does it map a row to an object?" Flask-SQLAlchemy over
  SQLAlchemy 2. Each class that inherits `db.Model` is a table named after the class. Each
  `Mapped[...]` attribute is a column. `relationship(...)` attributes are not columns, they
  are shortcuts to the linked rows. `db.select(...)` builds a query, `db.session.scalars(...)`
  runs it, and nothing is written until `db.session.commit()`.

## Clarifying questions, answered in character (Odile, who wrote the ticket)

Feature 1
- "Is a tool due today overdue?" No. It becomes overdue tomorrow.
- "Do you need a page too?" No, the endpoint is enough.
- "Two loans overdue by the same number of days, which first?" I do not mind, as long as it is
  the same order every time. (Reference: by loan id.)
- "A category that does not exist?" An empty list, not an error.
- "How is `days_overdue` counted?" Today minus the due date, in whole days. Due yesterday is 1.
- "Paging?" Not now. We have never had more than a dozen late.

Feature 2
- "Is the note required?" No.
- "Can a note be edited afterwards?" No. If it was wrong we will live with it.
- "Should the note show on the tool list?" No, the history on the tool page is enough.
- "Is there a return endpoint in the API?" No, and I am not asking for one. Only the
  `return_note` field in the loan JSON.
- "Why 200?" It has to fit on the label printer. Longer than that, tell me, do not cut it.

Feature 3
- "Does the three-tool limit still apply?" Yes, both rules.
- "Overdue and at the limit at once, which message?" The overdue one. That is the one they
  can fix by bringing something back.
- "The tool is already out and the member is overdue?" Say the tool is out. Same as today.
- "Is there a grace period?" No.
- "Should blocked members disappear from the dropdown?" Nice idea, not today.
- "Does being blocked stop someone returning a tool?" No. Returning is always allowed.

## Feature 1: the overdue list, `GET /api/loans/overdue`

Skill: a filtered and ordered query, read from the docs. About 20 lines. A competent beginner
needs 8 to 12 minutes with tests.

`app/api.py`: add `from datetime import date` and `from sqlalchemy.orm import joinedload` at
the top, import `Loan` from `app.models`, and add:

```python
@api.get("/loans/overdue")
def overdue_loans():
    today = date.today()
    query = (
        db.select(Loan)
        .where(Loan.returned_on.is_(None), Loan.due_on < today)
        .order_by(Loan.due_on, Loan.id)
        .options(joinedload(Loan.tool), joinedload(Loan.member))
    )
    category = request.args.get("category")
    if category:
        query = query.join(Loan.tool).where(Tool.category == category)
    payload = []
    for loan in db.session.scalars(query).all():
        data = loan_payload(loan)
        data["days_overdue"] = (today - loan.due_on).days
        payload.append(data)
    return jsonify(payload)
```

Earliest due date first is the same as longest overdue first, so the database can do the
sorting. `loan_payload()` already exists and gives the shape the ticket asks for. The
`joinedload` options are the answer to the probe "how many queries does that run": with them
the endpoint runs 1 query; without them it runs 1 plus one per tool and one per member touched
(7 on the sample data).

`tests/test_overdue.py` (new, 4 tests):

```python
from conftest import add_member, add_tool, lend


def test_overdue_lists_only_loans_that_are_out_and_past_due(client, drill, plane, member):
    saw = add_tool("PW-02", "Jigsaw", "power")
    lend(drill, member, days_ago=7)  # due today: not overdue yet
    lend(plane, member, days_ago=30, returned_days_ago=3)  # came back late, but it is back
    late = lend(saw, member, days_ago=10)  # due three days ago
    data = client.get("/api/loans/overdue").get_json()
    assert [row["id"] for row in data] == [late.id]
    assert data[0]["days_overdue"] == 3
    assert data[0]["tool"] == {"tag": "PW-02", "name": "Jigsaw"}
    assert data[0]["member"]["name"] == "Ines Varga"


def test_overdue_puts_the_longest_overdue_first(client, drill, plane, member):
    lend(drill, member, days_ago=9)  # two days over
    lend(plane, add_member("Tobias Okonjo"), days_ago=20)  # six days over
    data = client.get("/api/loans/overdue").get_json()
    assert [row["tool"]["name"] for row in data] == ["Hand plane", "Cordless drill"]
    assert [row["days_overdue"] for row in data] == [6, 2]


def test_overdue_is_an_empty_list_when_nothing_is_late(client, drill, member):
    lend(drill, member, days_ago=1)
    resp = client.get("/api/loans/overdue")
    assert resp.status_code == 200
    assert resp.get_json() == []


def test_overdue_can_be_narrowed_to_one_category(client, drill, plane, member):
    lend(drill, member, days_ago=9)
    lend(plane, add_member("Tobias Okonjo"), days_ago=20)
    data = client.get("/api/loans/overdue?category=power").get_json()
    assert [row["tool"]["name"] for row in data] == ["Cordless drill"]
```

Against the sample data the endpoint returns the Tile cutter (6), the Cordless drill (3) and
the Hand plane (2), in that order, and `?category=power` returns the first two.

Hint ladder for this feature:
1. "What does `open_loans()` in the service do? Could you start from that shape?"
2. "In plain SQL: `SELECT * FROM loan WHERE returned_on IS NULL AND due_on < today ORDER BY
   due_on`. Now find each piece in the docs."
3. "Search the docs for 'is_' and for 'order_by'." For the category: "search for 'join'."
4. `Loan.returned_on.is_(None)`, `Loan.due_on < date.today()`, `.order_by(Loan.due_on)`,
   `.join(Loan.tool)`.
5. `db.select(Loan).where(Loan.returned_on.is_(None), Loan.due_on < date.today()).order_by(Loan.due_on)`
   and `db.session.scalars(query).all()`.

Usual mistakes:
- `where(Loan.returned_on is None)`. Python evaluates `is None` to `False` before SQLAlchemy
  sees it, so the query silently returns nothing and no error is raised. This is the most
  common one. `== None` happens to work; `.is_(None)` is the documented spelling.
- `<=` instead of `<`, so a tool due today is listed.
- Loading every loan and filtering with `loan.is_overdue` in Python. It passes the tests. Ask
  what happens with ten years of loan history, then let them move the filter into the query.
- Trying `where(Loan.is_overdue)`, which raises `ArgumentError` because it is a property.
- Sorting in Python by `days_overdue`, or `order_by(Loan.due_on.desc())`, which is backwards.
- Building the dictionary by hand and leaving out fields `loan_payload()` already gives.
- Filtering the category in Python after the query instead of with a join.
- Putting the route in `views.py`, where it would be `/loans/overdue` without the `/api` prefix.
- No test for "due today" or for "returned late", the two edges the ticket names.

## Feature 2: a condition note on return (schema change)

Skill: change the schema, rebuild the database, update the seed, and carry the new field
through the model, the service, the route and the template. About 20 changed lines over five
files. A competent beginner needs 12 to 18 minutes with tests, most of it lost or saved at the
"no such column" moment.

What should happen: they add the column, reload the tool page, and get a 500 with
`sqlite3.OperationalError: no such column: loan.return_note`, while `./run.sh test` is green.
The README section "Changing a model" and `DOCS-OFFLINE.md` both explain why. The fix is
`./run.sh rebuild-db`, which works with the server running. Deleting `app.db` by hand while
the server runs is the wrong move; if they do it, ask what the server is holding open.

`app/models.py`, in `Loan`:

```python
    returned_on: Mapped[Optional[date]]  # empty while the tool is still out
    return_note: Mapped[Optional[str]] = mapped_column(String(200))
```

and in `Loan.to_dict()`:

```python
            "return_note": self.return_note,
```

`app/services/lending.py`:

```python
NOTE_MAX_LENGTH = 200


def check_in(loan, note=None):
    """Mark a loan as returned today, with an optional note about the tool's condition.

    Raises LendingError if the loan was already returned or the note is too long.
    """
    if loan.returned_on is not None:
        raise LendingError("%s was already returned" % loan.tool.name)
    note = (note or "").strip()
    if len(note) > NOTE_MAX_LENGTH:
        raise LendingError("That note is too long. Keep it to %d characters." % NOTE_MAX_LENGTH)
    loan.returned_on = date.today()
    loan.return_note = note or None
    db.session.commit()
    return loan
```

`app/views.py`, in `return_loan`, one changed line:

```python
        check_in(loan, note=request.form.get("note"))
```

`app/templates/tools/detail.html`, the return form:

```html
<form method="post" action="{{ url_for('views.return_loan', loan_id=loan.id) }}">
  <label>Condition note (optional)
    <input type="text" name="note" maxlength="200" size="40">
  </label>
  <button type="submit">Mark as returned</button>
</form>
```

and the history table gets a fifth column:

```html
  <tr><th>Member</th><th>Borrowed</th><th>Due</th><th>Returned</th><th>Note</th></tr>
  ...
    <td>{{ past.return_note or "" }}</td>
```

`seed.py`: three rows in `LOANS` gain a fifth value, and the loop reads it.

```python
    ("PW-01", 3, 21, 15, "Chuck slips under load"),
    ("PW-04", 5, 25, 19, "Blade is chipped"),  # brought back three days late
    ("GD-02", 7, 16, 4, "Sharpened before returning"),
```

```python
    for tag, who, borrowed, returned, *note in LOANS:
        ...
                returned_on=None if returned is None else today - timedelta(days=returned),
                return_note=note[0] if note else None,
```

Then `./run.sh rebuild-db`, and the Tile cutter page shows "Blade is chipped" in its history.

`tests/test_return_note.py` (new, 4 tests):

```python
from datetime import date

from app.services.lending import check_in, current_loan
from conftest import lend


def test_return_with_a_note_saves_it_and_shows_it_in_the_history(client, drill, member):
    loan = lend(drill, member, days_ago=3)
    resp = client.post(
        "/loans/%d/return" % loan.id, data={"note": "  Chuck is loose  "}, follow_redirects=True
    )
    assert loan.returned_on == date.today()
    assert loan.return_note == "Chuck is loose"
    assert "Chuck is loose" in resp.get_data(as_text=True)


def test_a_blank_note_is_stored_as_no_note(client, drill, member):
    loan = lend(drill, member, days_ago=3)
    client.post("/loans/%d/return" % loan.id, data={"note": "   "})
    assert loan.returned_on == date.today()
    assert loan.return_note is None


def test_a_note_over_200_characters_is_refused_and_the_tool_stays_out(client, drill, member):
    loan = lend(drill, member, days_ago=3)
    resp = client.post(
        "/loans/%d/return" % loan.id, data={"note": "x" * 201}, follow_redirects=True
    )
    assert "too long" in resp.get_data(as_text=True)
    assert loan.returned_on is None
    assert current_loan(drill).id == loan.id


def test_loan_json_carries_the_note(drill, member):
    loan = lend(drill, member, days_ago=3)
    assert loan.to_dict()["return_note"] is None
    check_in(loan, note="Blade is dull")
    assert loan.to_dict()["return_note"] == "Blade is dull"
```

The existing test `test_return_button_marks_the_loan_returned` posts no form data at all and
must keep passing, which is why the route reads the field with `.get`.

Hint ladder for this feature:
1. "How does the lend form get `member_id` from the page into `checkout()`? The note takes
   the same path."
2. "The model has a new column. Does the table in `app.db` have it? How could you check?"
3. "Read 'Changing a model' in the README", or "search the docs for 'create_all'".
4. `./run.sh rebuild-db`, and `request.form.get("note")`.
5. `return_note: Mapped[Optional[str]] = mapped_column(String(200))` and
   `check_in(loan, note=request.form.get("note"))`.

Usual mistakes:
- Stuck at the 500, or "fixing" it by deleting `app.db` under the running server, or by
  stopping to write a migration. Rebuilding is the intended answer in a round this size. Saying
  "in production this would be a migration" is a plus.
- Forgetting `seed.py`, so the rebuilt database has no notes and the page looks unchanged.
- Storing `""` for a blank note, or not trimming. The ticket asks for "no note".
- Trusting `maxlength="200"` in the HTML, or trusting `String(200)`. The first only limits a
  browser, and SQLite does not enforce the second. The check has to be in Python.
- Checking the length after setting `returned_on`, so a refused note still returns the tool.
- Calling `check_in(loan)` first and setting `loan.return_note` afterwards without a second
  commit. The note is never written. A test that reads the note back after the request
  catches it, because the fixture discards uncommitted work the way the server does. A
  candidate without that test finds out in the browser, or does not. This is the "nothing
  is written until commit" lesson from the primer.
- `request.form["note"]` instead of `.get`, which turns a post with no note field into a 400
  and breaks the existing return test.
- The history column printing the word "None" for loans without a note.
- Leaving `return_note` out of `to_dict()`.

## Feature 3: no borrowing with an overdue tool (business rule, test first)

Skill: change a rule in the service module, with the failing test written first. About 15
lines of app code. The judgment is in where the rule goes and which cases the tests pin down.
A competent beginner needs 10 to 15 minutes.

What to watch for: the first thing they write is a test in `tests/` that sets up an overdue
loan with `lend(..., days_ago=...)`, calls `checkout()`, and expects `LendingError`. They run
it and it fails because no error is raised. Only then do they open `lending.py`.

`app/services/lending.py`:

```python
def blocked_reason(member):
    """Why this member may not borrow right now, or None if they may."""
    loans = open_loans(member)
    if any(loan.is_overdue for loan in loans):
        return "%s has an overdue tool and cannot borrow until it is back" % member.name
    if len(loans) >= MAX_OPEN_LOANS:
        return "%s already has %d tools out" % (member.name, MAX_OPEN_LOANS)
    return None


def checkout(tool, member):
    """Lend a tool to a member. Returns the new Loan, or raises LendingError."""
    if current_loan(tool) is not None:
        raise LendingError("%s is already out on loan" % tool.name)
    reason = blocked_reason(member)
    if reason is not None:
        raise LendingError(reason)
    today = date.today()
    ...  # the rest is unchanged
```

`app/api.py`, in `get_member` (and import `blocked_reason` from the service):

```python
    data["open_loans"] = [loan_payload(loan) for loan in open_loans(member)]
    data["can_borrow"] = blocked_reason(member) is None
```

No route code changes for the refusal itself. `borrow_tool` and `create_loan` already catch
`LendingError`, so the page flashes the new message and the API answers 409 with it. A
candidate who sees that before writing anything in the routes has understood the app. Using
`loan.is_overdue` in Python is fine here: a member has at most three open loans.

`tests/test_overdue_block.py` (new, 6 tests; the first is the one to write first):

```python
import pytest

from app.services.lending import LendingError, checkout, current_loan
from conftest import add_tool, lend


def test_checkout_refuses_a_member_with_an_overdue_tool(drill, plane, member):
    lend(plane, member, days_ago=15)  # due yesterday
    with pytest.raises(LendingError) as error:
        checkout(drill, member)
    assert "Ines Varga has an overdue tool" in str(error.value)
    assert current_loan(drill) is None


def test_a_tool_due_today_does_not_block_borrowing(drill, plane, member):
    lend(plane, member, days_ago=14)  # due today
    assert checkout(drill, member).member_id == member.id


def test_a_late_return_does_not_block_once_the_tool_is_back(drill, plane, member):
    lend(plane, member, days_ago=30, returned_days_ago=2)
    assert checkout(drill, member).member_id == member.id


def test_overdue_wins_over_the_three_tool_limit_in_the_message(drill, plane, member):
    lend(plane, member, days_ago=15)
    lend(add_tool("HD-11", "Chisel"), member)
    lend(add_tool("HD-12", "Mallet"), member)
    with pytest.raises(LendingError) as error:
        checkout(drill, member)
    assert "overdue" in str(error.value)


def test_api_and_page_both_refuse_an_overdue_member(client, drill, plane, member):
    lend(plane, member, days_ago=15)
    resp = client.post("/api/loans", json={"tool_id": drill.id, "member_id": member.id})
    assert resp.status_code == 409
    assert "overdue" in resp.get_json()["error"]
    page = client.post(
        "/tools/%d/borrow" % drill.id, data={"member_id": member.id}, follow_redirects=True
    )
    assert "Ines Varga has an overdue tool" in page.get_data(as_text=True)
    assert current_loan(drill) is None


def test_member_json_says_whether_they_can_borrow(client, drill, plane, member):
    assert client.get("/api/members/%d" % member.id).get_json()["can_borrow"] is True
    lend(plane, member, days_ago=15)
    assert client.get("/api/members/%d" % member.id).get_json()["can_borrow"] is False
```

Run before the change, four of these fail (the first, the fourth, the fifth and the sixth) and
two pass, because "due today" and "late but returned" are already allowed. That is worth
pointing out afterwards: a test that passes before the change proves nothing yet about the
change, but it does guard the edge once the rule exists.

Against the sample data after this feature: Ines Varga, Tobias Okonjo and Deshawn Pruitt
cannot borrow (overdue), Marta Lindahl cannot (three tools out), the other four can.

Hint ladder for this feature:
1. "Look at `test_checkout_refuses_a_member_with_three_tools_out`. Could your first test have
   that shape?"
2. "How do the existing tests create a loan that started in the past?"
3. "Read the docstring of `lend()` in `tests/conftest.py`", or "search the docs for
   'pytest.raises'".
4. `lend(plane, member, days_ago=15)` then `with pytest.raises(LendingError): checkout(drill, member)`.
5. In `checkout()`:
   `if any(loan.is_overdue for loan in open_loans(member)): raise LendingError(...)`.

Usual mistakes:
- Writing the rule first and the test second, or never showing the test failing.
- A "first" test that already passes, for example one that only repeats the three-tool case.
- Not finding `lend()`, and trying to create an overdue loan through `checkout()` and then
  changing its dates by hand.
- `<=` on the due date, or counting loans that came back late.
- Putting the check in `api.py` or `views.py`. Then one of the two entry points lets the loan
  through. The service is the only place both pass through.
- Working out `can_borrow` in `api.py` with its own logic, usually forgetting the three-tool
  limit, so the field and the real rule disagree. One function that both `checkout()` and the
  endpoint call is the point of the last criterion.
- Changing the wording of the three-tool message and breaking two existing tests.

## How far candidates get

Time is counted from 0:12, when the ticket is pasted.

- Strong: feature 1 complete with the category filter and three or four tests by about 0:24.
  Feature 2 complete, including the rebuild and the seed, with tests by about 0:38. For feature
  3 the failing test and the rule in the service by 0:45, with `can_borrow` done or described.
  Uses no hint beyond rung 1. Narrates the "no such column" moment before it happens.
- Average: feature 1 working by about 0:27, perhaps without the category filter or with thin
  tests. Feature 2 working in the browser by 0:45 after one or two hints at the rebuild, with
  the blank-note and long-note cases only partly handled. Feature 3 talked through, not built.
- Weak: feature 1 returns a list by 0:45 but with a wrong edge (all open loans, or due today
  included), found by you and not by a test, after rung 3 or 4. Feature 2 not reached, or
  stopped at the 500.

A candidate who finishes 1 and 2 cleanly and can explain where feature 3 would go has had a
good round. Two features with tests beat three without.

## Phase 3 (0:45 to 0:56): real answers in this codebase

Efficiency
- N+1, three places. `/` runs 15 queries for 14 tools: one for the tools and one
  `current_loan(tool)` each. `/api/tools` does the same, and applies `?available=1` in Python
  afterwards. `/members` runs 9 queries for 8 members. Fix for the tool list: one query for all
  open loans, turned into a dictionary, which makes 2 queries however many tools there are:
  `open_by_tool = {loan.tool_id: loan for loan in db.session.scalars(db.select(Loan).where(Loan.returned_on.is_(None)))}`.
  Fix for the member list, one query:
  `db.select(Member, func.count(Loan.id)).outerjoin(Loan, (Loan.member_id == Member.id) & Loan.returned_on.is_(None)).group_by(Member.id)`.
- Indexes. Every hot query filters `loan` on `tool_id` or `member_id` together with
  `returned_on IS NULL`, and SQLite does not index foreign keys by itself. The loan table only
  grows, while open loans stay few. Good answers: `index=True` on `tool_id` and `member_id`; a
  composite `Index("ix_loan_tool_open", Loan.tool_id, Loan.returned_on)`; best, a partial
  index over open loans only. For the overdue list, an index that covers `returned_on` and
  `due_on`.
- The most expensive request today is the tool list, because of the N+1, not any single query.

Scalability ("10x traffic", and the substitute for the script's email question, which does not
apply to this app: "Two desks lend the same tool in the same second. What happens, and what
should?")
- `checkout()` is check-then-insert. Two requests can both find `current_loan(tool)` empty and
  both insert, and the tool then has two open loans. The same holds for the three-tool limit.
  The fix that makes the database enforce it is a partial unique index:
  `Index("one_open_loan_per_tool", Loan.tool_id, unique=True, sqlite_where=Loan.returned_on.is_(None))`,
  with `IntegrityError` caught in `checkout()` and turned into `LendingError`. On PostgreSQL,
  locking the tool row with `SELECT ... FOR UPDATE` inside the transaction also works. The
  member limit cannot be a unique index; it needs the member row locked, or the count
  re-checked inside the same transaction as the insert.
- SQLite allows one writer at a time, and `./run.sh serve` is the development server. The
  first steps are a real WSGI server with several workers and a server database.
- Lists have no paging: `/api/tools`, the overdue list, and the history on a tool page, which
  grows for ever.

Caching
- Availability is read far more often than it changes, and only `checkout()` and `check_in()`
  change it. A stored `Tool.current_loan_id`, updated in those two functions in the same
  commit, removes the per-tool query; the invalidation story is "those two functions are the
  only writers".
- The overdue list could be cached, but it changes at midnight without any write happening.
  A candidate who notices that has understood invalidation.

Usability, for the person at the desk using the tool page every day
- The lend form is a dropdown of every member in name order. At 500 members it needs a search
  box, or a member number to type.
- There is no way to find a tool by its tag, which is what is printed on the sticker in the
  volunteer's hand.
- The tool list does not say who has a tool. Returning one means finding it in the list and
  opening its page; a "returns" box that takes a tag would be one step.
- A blocked member is still offered in the dropdown and the refusal only appears after
  submitting. Grey them out and say why.
- "Mark as returned" has no confirmation and no undo.
- After feature 1: a page for the overdue list, with each member's email as a link.

Smaller warts a sharp candidate may raise: `POST /api/loans` accepts `true` as an id, because
`True` is an `int` in Python; dates are the server's local date, with no time zone; the
flash-message cookie is signed with a hard-coded development key.

## Questions to expect, with short answers

- "Why does the service commit and not the route?" So that the rule and the write succeed or
  fail together, and both entry points get the same behaviour. The cost is that one request
  cannot group two service calls into a single transaction.
- "Why 409 for a refused loan?" The request is well formed; it conflicts with the current
  state of the tool or the member. 400 is for a body the server cannot use.
- "Why does the page redirect after a POST?" So that reloading the page does not submit the
  form again. The message has to survive the redirect, which is what `flash()` is for.
- "Why `lend()` in the tests and not `checkout()`?" `checkout()` always dates the loan today.
  The tests need loans that began in the past, and need to build states the rules would refuse.
- "Why is `is_overdue` a property and not a column?" It depends on today's date, so a stored
  value would be wrong the next morning.
