# peewee quick reference (offline excerpt)

Trimmed from the peewee docs to the calls this codebase uses. Read `app/models.py` first:
every model inherits `BaseModel`, whose `Meta.database` is the shared `db` in `app/db.py`.
The models in the examples below (`Department`, `Employee`, `Invoice`, `Project`, `Tag`)
are illustrative, not the ones in this repo.

## Fetching one row

```python
Employee.get_by_id(5)                       # raises Employee.DoesNotExist if missing
Employee.get(Employee.badge == "E-104")     # same, any expression
Employee.get_or_none(Employee.id == 5)      # returns None instead of raising
Employee.select().where(...).first()        # None if the query is empty
```

Comparison operators in expressions: `==`, `!=`, `<`, `<=`, `>`, `>=`, `<<` (IN),
`>>` (IS NULL), `%` (LIKE), `**` (ILIKE, case-insensitive). Combine with `&` and `|`,
and put parentheses around each side:

```python
Invoice.select().where((Invoice.employee == emp) & (Invoice.status == "paid"))
```

`fn.LOWER(Employee.name) == "ada"` and `fn.TRIM(...)` apply SQL functions to a column
inside an expression.

## Building queries

```python
q = Invoice.select()                                  # SELECT * FROM invoice
q = q.where(Invoice.issued_on >= since)               # add a filter (returns a new query)
q = q.order_by(Invoice.issued_on)                     # or Invoice.issued_on.desc()
q = q.limit(25).offset(50)
q = q.paginate(page, paginate_by=25)                  # page is 1-based
q.count()                                             # SELECT COUNT(*) wrapped around q
q.exists()                                            # True/False
for inv in q: ...                                     # iterating runs the query
list(q)                                               # or materialise it
```

Queries are lazy: nothing hits the database until you iterate, call `.count()`,
`.first()`, `.scalar()`, and so on.

## Foreign keys and joins

A `ForeignKeyField(Department, backref="employees")` on `Employee` gives you two things:

```python
emp.department         # the related Department (runs a query the first time, then cached)
emp.department_id      # the raw integer, no query
dept.employees         # a query: Employee.select().where(Employee.department == dept)
```

Accessing `emp.department` inside a loop over many employees is one query per employee
(the "N+1" problem). To fetch both in one query, select both models and join:

```python
emps = Employee.select(Employee, Department).join(Department).order_by(Employee.name)
for e in emps:
    e.department.name  # no extra query; Department was loaded with the row
```

`.join(Model)` follows the foreign key between the two models automatically. Join
direction matters: starting from `Invoice`, `.join(Employee)` follows `Invoice.employee`.
To join a second table from the first model again, use `.switch(Invoice).join(Project)`.

## Aggregates and grouping

```python
from peewee import fn

# Total paid per employee within one project.
rows = (
    Employee.select(Employee, fn.SUM(Invoice.amount).alias("billed"))
    .join(Invoice)
    .where((Invoice.project == project) & (Invoice.status == "paid"))
    .group_by(Employee)
    .order_by(fn.SUM(Invoice.amount).desc())
)
for e in rows:
    e.name, e.billed                # the alias becomes an attribute

# Other aggregates: fn.COUNT(Invoice.id), fn.MIN(Invoice.issued_on), fn.MAX(...), fn.AVG(...)
# .having(fn.COUNT(Invoice.id) > 1) filters groups after aggregation.

# A single value:
Invoice.select(fn.SUM(Invoice.amount)).where(Invoice.project == project).scalar()
```

`.dicts()` or `.tuples()` on a query returns plain rows instead of model instances:

```python
for row in Employee.select(Employee.name, Employee.badge).dicts():
    row["name"]
```

## Creating, updating, deleting

```python
dept = Department.create(name="Design", floor=4, headcount=10)      # INSERT, returns instance
tag, created = Tag.get_or_create(slug="urgent", defaults={"label": "Urgent"})

dept.headcount = 12
dept.save()                         # UPDATE by primary key

Invoice.update(status="void").where(Invoice.id == 7).execute()     # bulk UPDATE
Invoice.delete().where(Invoice.project == project).execute()       # bulk DELETE
invoice.delete_instance()

Invoice.insert_many([{"project": p, "employee": e}, ...]).execute()  # bulk INSERT
```

A `CharField(unique=True)` makes a duplicate `create()` raise `peewee.IntegrityError`.

## Transactions

```python
from app.db import db

with db.atomic():
    # Everything in this block is one transaction. An exception rolls it all back
    # and is re-raised; a normal exit commits.
    i1 = Invoice.create(project=project, employee=emp)
    i2 = Invoice.create(project=project, employee=emp)
```

`atomic()` blocks can nest (inner ones become savepoints). SQLite serialises writers, so a
read-then-write done inside one `atomic()` block cannot interleave with another writer's
read-then-write.

## Connections

`db.connect()` / `db.close()` / `db.is_closed()`. The Flask app opens a connection before
each request and closes it after (see `create_app()`), so route code never manages
connections. Outside a request (scripts, tests that touch models directly) wrap the work
in `with db:`.

## Errors

```python
peewee.DoesNotExist          # also Model.DoesNotExist, e.g. Employee.DoesNotExist
peewee.IntegrityError        # unique / foreign key / not-null violation
```

## Flask bits used alongside

```python
from flask import request, jsonify, abort, Response, current_app, render_template, url_for

body = request.get_json(silent=True) or {}     # None -> {} when the body is not JSON
return jsonify({...}), 201                      # tuple sets the status code
abort(404)                                      # HTML 404 page
abort(422, "quantity must be a positive integer")   # description becomes the response body
Response(text, mimetype="text/plain",
         headers={"Content-Disposition": 'attachment; filename="report.txt"'})
current_app.cache                               # attributes set on the app in create_app()
url_for("pages.widget_detail", widget_id=7)     # "blueprint.function_name"; _external=True for absolute
```

Jinja: `{{ x }}` prints, `{% for w in widgets %}...{% endfor %}` loops, `{{ url_for(...) }}`
links, `{% extends "base.html" %}` + `{% block content %}` fills the layout, and
`{% if rows %}...{% else %}...{% endif %}` handles an empty list.

## Test client

```python
resp = client.get("/api/widgets?page=2")
resp.status_code
resp.get_json()
resp.get_data(as_text=True)
resp.headers["Content-Type"]
resp = client.post("/api/widgets", json={"name": "gear", "quantity": 3})
```

`monkeypatch.setattr(obj, "name", value)` swaps an attribute for one test (pytest built-in).
