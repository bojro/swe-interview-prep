# Flask-SQLAlchemy quick reference (offline)

A condensed reference for the calls this codebase uses, for working without internet. It
covers Flask-SQLAlchemy 3.1 on SQLAlchemy 2.0. Read `app/db.py` and `app/models.py` first:
there is one shared handle, `db`, every model inherits `db.Model`, and every query goes
through `db.session`. The models in the examples below (`Boat`, `Rower`, `Outing`, a rowing
club's logbook) are illustrative, not the ones in this repo.

## Declaring a model

```python
from datetime import date
from typing import Optional

from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

class Boat(db.Model):                                        # table name: "boat"
    id: Mapped[int] = mapped_column(primary_key=True)        # assigned by the database
    name: Mapped[str] = mapped_column(String(40), unique=True)
    seats: Mapped[int] = mapped_column(default=1)            # value used when you give none
    notes: Mapped[Optional[str]]                             # Optional = may be empty (NULL)

    outings: Mapped[list["Outing"]] = relationship(back_populates="boat")   # not a column

class Outing(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    boat_id: Mapped[int] = mapped_column(ForeignKey("boat.id"))     # the real link column
    rower_id: Mapped[int] = mapped_column(ForeignKey("rower.id"))
    went_out_on: Mapped[date]
    distance_km: Mapped[float] = mapped_column(default=0.0)
    cancelled_on: Mapped[Optional[date]]

    boat: Mapped["Boat"] = relationship(back_populates="outings")   # outing.boat, not a column
    rower: Mapped["Rower"] = relationship(back_populates="outings")
```

Python types you can put inside `Mapped[...]`: `int`, `str`, `bool`, `float`, `date`,
`datetime`. A plain `Mapped[str]` is required text of any length; `mapped_column(String(40))`
states a length, which SQLite records but does not enforce. Useful `mapped_column` options:
`default=`, `unique=True`, `index=True`. The table is named after the class in snake_case
(`BoatHouse` becomes `boat_house`).

## Adding or changing a column

`db.create_all()` creates tables that do not exist yet. It never alters a table that is
already there. So after you add a column to a model, a database file built before the
change still has the old table, and the next query fails with
`sqlite3.OperationalError: no such column: boat.notes`. Rebuild the database
(`./run.sh rebuild-db` here) and add the new value to the seed data. A new column that old
rows cannot fill should be `Optional` or have a `default`.

## Fetching one row

```python
db.session.get(Boat, 5)                  # by primary key; None if there is no such row
db.get_or_404(Boat, 5)                   # same, but aborts the request with a 404 page
db.session.scalars(db.select(Rower).where(Rower.email == email)).first()   # first match or None
db.session.scalars(db.select(Rower).where(Rower.email == email)).one()     # exactly one, else an error
db.one_or_404(db.select(Rower).where(Rower.email == email))                # one row or a 404 page
```

## Building and running a query

Building a query runs nothing. It runs when you hand it to the session.

```python
query = db.select(Outing)                                    # SELECT * FROM outing
query = query.where(Outing.distance_km >= 5)                 # each call returns a new query
query = query.where(Outing.went_out_on < date.today())       # a second where() means AND
query = query.order_by(Outing.went_out_on.desc(), Outing.id) # newest first, id breaks ties
query = query.limit(20).offset(40)

db.session.scalars(query).all()          # list of Outing objects
db.session.scalars(query).first()        # one Outing or None
db.session.execute(query).all()          # list of rows; use this when selecting several things
db.session.scalar(db.select(db.func.count()).select_from(Outing))   # a single value
```

Conditions you can put inside `where(...)`:

```python
Outing.cancelled_on.is_(None)            # IS NULL: "no value". Do not write == None
Outing.cancelled_on.is_not(None)         # IS NOT NULL
Outing.went_out_on < date.today()        # dates compare like numbers
Boat.seats.in_([1, 2])
Boat.name.ilike("%swift%")               # case-insensitive contains
db.or_(Boat.seats == 1, Boat.seats == 8) # OR; commas or repeated where() mean AND
```

Selecting one column instead of whole objects:

```python
db.session.scalars(db.select(Boat.name).order_by(Boat.name)).all()   # ["Heron", "Swift"]
db.session.scalars(db.select(Boat.seats).distinct()).all()           # each value once
```

## Relationships, joins and the N+1 problem

```python
outing.boat            # the related Boat (runs a query the first time you touch it)
outing.boat_id         # the raw integer, no query
boat.outings           # list of that boat's Outing objects (also a query the first time)
```

Touching `outing.boat` inside a loop over many outings runs one extra query per outing.
To load the related rows up front, add loader options to the query:

```python
from sqlalchemy.orm import joinedload, selectinload

db.select(Outing).options(joinedload(Outing.boat), joinedload(Outing.rower))   # one query with JOINs
db.select(Boat).options(selectinload(Boat.outings))                            # one extra query for all boats
```

To filter or sort by a column on a related table, join through the relationship:

```python
query = (
    db.select(Outing)
    .join(Outing.boat)                   # JOIN boat ON boat.id = outing.boat_id
    .where(Boat.seats == 1)
    .order_by(Boat.name)
)
```

`join()` is for filtering and sorting. It does not load `outing.boat` for you; that is what
`joinedload` is for, and the two can be used together.

## Counting and grouping

```python
from sqlalchemy import func              # also available as db.func

# Outings and total distance per rower, biggest total first.
query = (
    db.select(Rower.name, func.count(Outing.id), func.sum(Outing.distance_km))
    .join(Outing.rower)
    .where(Outing.cancelled_on.is_(None))
    .group_by(Rower.id)
    .order_by(func.sum(Outing.distance_km).desc())
)
for name, outings, total_km in db.session.execute(query).all():
    ...
```

Other aggregates: `func.min(...)`, `func.max(...)`, `func.avg(...)`. `.having(func.count(Outing.id) > 3)`
filters the groups after counting. An inner `join` drops rowers with no outings; to keep
them with a count of 0, start from the rower and use an outer join:
`db.select(Rower.name, func.count(Outing.id)).outerjoin(Rower.outings).group_by(Rower.id)`.

## Creating, updating, deleting

Nothing is written until `db.session.commit()`.

```python
boat = Boat(name="Kestrel", seats=2)
db.session.add(boat)
db.session.commit()                      # INSERT happens here; boat.id is set afterwards

boat.notes = "Rigger replaced"           # change an attribute like any Python object
db.session.commit()                      # UPDATE

db.session.delete(boat)
db.session.commit()                      # DELETE

db.session.rollback()                    # throw away everything since the last commit
```

Setting a relationship fills in the link column for you: `Outing(boat=boat, rower=rower, ...)`
sets `boat_id` and `rower_id` at commit. Breaking a table rule, such as a duplicate value in
a `unique=True` column, raises `sqlalchemy.exc.IntegrityError` at commit; call
`db.session.rollback()` before using the session again.

## Older spelling you may see elsewhere

| Older style | Style used in this repo |
|---|---|
| `Boat.query.get(5)` | `db.session.get(Boat, 5)` |
| `Boat.query.filter_by(seats=2).all()` | `db.session.scalars(db.select(Boat).where(Boat.seats == 2)).all()` |
| `Boat.query.filter(Boat.seats > 1).first()` | `db.session.scalars(db.select(Boat).where(Boat.seats > 1)).first()` |
| `name = db.Column(db.String(40), nullable=False)` | `name: Mapped[str] = mapped_column(String(40))` |

## Flask bits used alongside

```python
from flask import abort, flash, jsonify, redirect, render_template, request, url_for

request.args.get("page", type=int)              # ?page=2 in the URL; None if missing or not a number
request.form.get("crew_name")                   # a field from a submitted HTML form; None if missing
body = request.get_json(silent=True) or {}      # JSON body; {} when the body is missing or not JSON
return jsonify({...}), 201                       # tuple sets the status code
abort(404)                                       # HTML error page
flash("Saved.")                                  # one-line message shown on the next page
flash("That boat is out.", "error")              # second argument is a category for styling
return redirect(url_for("pages.boat_detail", boat_id=7))   # "blueprint.function_name"
return render_template("boats/detail.html", boat=boat)
```

Jinja: `{{ x }}` prints, `{% for b in boats %}...{% endfor %}` loops, `{{ url_for(...) }}`
links, `{% extends "base.html" %}` + `{% block content %}` fills the layout,
`{% if rows %}...{% else %}...{% endif %}` handles an empty list, `{{ value or "" }}` prints
nothing for None, and `{{ value|some_filter }}` runs a filter registered in `create_app()`.
A form field is `<input type="text" name="crew_name">`; its value arrives as
`request.form.get("crew_name")`.

## Test client and pytest

```python
resp = client.get("/api/boats?seats=2")
resp.status_code
resp.get_json()
resp.get_data(as_text=True)                                   # the HTML as a string
resp = client.post("/api/outings", json={"boat_id": 3})       # JSON body
resp = client.post("/boats/3/book", data={"crew_name": "B"})  # form fields
resp = client.post("/boats/3/book", data={...}, follow_redirects=True)   # follow the redirect, get the final page

with pytest.raises(ValueError) as error:                       # the block must raise
    do_the_thing()
assert "too many" in str(error.value)
```

A test function receives a fixture by naming it as a parameter; the fixtures live in
`tests/conftest.py`. `./run.sh test -k note` runs only the tests whose names contain "note".
