# Pony ORM, offline excerpt (0.7.x)

Condensed from docs.ponyorm.org for use without a network. The entities in the examples are
illustrative; the real ones live in `app/models.py`. Pony's distinguishing idea: queries are
Python generator expressions that Pony translates to SQL.

## 1. Database, entities, binding

```python
from pony.orm import Database, Required, Optional, Set, PrimaryKey, composite_key

db = Database()

class Department(db.Entity):
    id = PrimaryKey(int, auto=True)
    name = Required(str)
    floor = Optional(str)            # Optional str stores '' when not given
    employees = Set("Employee")      # one side of a relationship

class Employee(db.Entity):
    name = Required(str)             # with no PrimaryKey, Pony adds id = PrimaryKey(int, auto=True)
    badge = Required(str, unique=True)
    salary = Required(int, default=0)
    department = Required(Department)   # the other side; both sides must be declared
    invoices = Set("Invoice")

db.bind(provider="sqlite", filename="/abs/path/app.db", create_db=True)
db.generate_mapping(create_tables=True)
```

`bind` and `generate_mapping` run once per process. `create_tables=True` creates tables that
do not exist yet; it never adds columns to a table that already exists. `default=` accepts a
value or a callable (`default=datetime.now`). `composite_key(a, b)` adds a UNIQUE constraint
over two attributes. Relationships are always declared on both entities (`Set` on the "many"
side, `Required`/`Optional` on the "one" side).

## 2. db_session

Every database interaction happens inside a `db_session`, as a decorator or a context manager:

```python
from pony.orm import db_session

@db_session
def view():
    ...

with db_session:
    ...
```

On normal exit the session commits; if an exception escapes it rolls back. Objects loaded in
one session are stale outside it. Inside a session, `commit()` writes and starts a new
transaction, `rollback()` discards, and `flush()` sends pending INSERT/UPDATE statements
without committing. Autoincrement ids are `None` until the row is flushed; Pony flushes
automatically before running any query, so call `flush()` explicitly only when you need the
id right after creating an object.

## 3. Creating, fetching, updating, deleting

```python
emp = Employee(name="Ada", badge="E-104", salary=Decimal("5200.00"), department=design)

Employee[7]                     # by primary key; raises pony.orm.ObjectNotFound if missing
Employee.get(badge="E-104")     # by any attributes; returns None if missing
Employee.exists(badge="E-104")  # True/False without loading the object
emp.salary += 100               # plain attribute assignment; saved at flush/commit
emp.delete()
emp.to_dict()                   # {'id': 7, 'name': 'Ada', ..., 'department': 1}; relationship as pk
```

A unique-constraint violation surfaces at flush or commit as
`pony.orm.TransactionIntegrityError`. The whole session is then unusable until `rollback()`.

Get-or-create is two statements: `emp = Employee.get(badge=b) or Employee(badge=b, name=n, ...)`.

## 4. Selecting with generator syntax

```python
from pony.orm import select, desc

select(e for e in Employee)                                       # a Query, nothing runs yet
select(e for e in Employee if e.salary > 0 and e.floor < 3)       # WHERE
select(e for e in Employee if e.department.name == "Design")      # joins follow attributes
select(d for d in Department if "ops" in d.name.lower())          # LIKE '%ops%' on LOWER(name)
select(e for e in Employee if e.badge.startswith("E-"))
select((e.department.name, count(e)) for e in Employee)           # tuples; GROUP BY is implicit
Employee.select()                                                 # same as select(e for e in Employee)
```

A query runs when you iterate it, slice it, or call a terminal method. Slicing returns a
plain list: `query[:]` for everything, `query[:3]` for the first three.

Query methods, all chainable until a terminal one:

```python
q = select(e for e in Employee)
q.filter(lambda e: e.salary > 0)       # add a condition (.where is a synonym)
q.order_by(Employee.name)              # ascending
q.order_by(desc(Employee.salary), Employee.name)
q.order_by(lambda e: desc(e.hired_on))
q.page(3, pagesize=25)                 # list for page 3 (1-based); past the end gives []
q.limit(25, offset=50)                 # list
q.prefetch(Employee.department)        # load the related objects in the same round trip
q.count()                              # SELECT COUNT(*)
q.first()                              # object or None
q.get()                                # exactly one object, or None; raises if several
q.exists()
q.show()                               # prints the result set as a table (debugging)
```

Query variables in the generator may be plain Python values from the enclosing scope:
`prefix = code.upper(); select(d for d in Department if d.code.startswith(prefix))`. Keep
conditions to `and`/`or`/comparisons/method calls on attributes; a chained comparison like
`1000 <= e.salary <= 9000` is not translatable, write it as two comparisons.

## 5. Aggregates

```python
from pony.orm import avg, count, sum, max, min, exists

avg(e.salary for e in Employee)                   # float, or None when there are no rows
avg(e.salary for e in dept.employees)             # over a collection
sum(i.amount for e in dept.employees for i in e.invoices)   # nested generator = join
count(i for i in Invoice if i.status == "paid")
sum(line.quantity for line in invoice.lines)
max(e.salary for e in Employee)
exists(e for e in Employee if e.salary == 0)
select(e.salary for e in Employee).avg()          # the same aggregates exist as Query methods
```

## 6. Collections (the Set side)

```python
dept.employees.count()
dept.employees.is_empty()
dept.employees.select()                    # a Query over the collection
dept.employees.order_by(desc(Employee.hired_on))[:]
emp.invoices.page(1, 25)
dept.employees.add(emp)                    # re-points emp.department at this department
dept.employees.clear()                     # deletes the employees, since Employee.department is Required
for emp in dept.employees: ...             # loads the whole collection once
```

## 7. Deleting in bulk

```python
from pony.orm import delete
delete(i for i in Invoice if i.status == "void")
```

## 8. Seeing the SQL

```python
from pony.orm import set_sql_debug
set_sql_debug(True)       # logs every statement to stdout
```

Count the SELECT lines for one page to see what a view really costs. Pony softens the classic
N+1: a loop that touches `e.department` for each employee loads the first one or two lazily,
then fetches the rest in a single `WHERE id IN (...)` statement. `.prefetch(Employee.department)`
makes that explicit. What it does not soften is volume: `sum(i.amount for i in e.invoices)`
inside a loop loads every invoice of every listed employee into memory; a grouped query
(`select((i.employee, sum(i.amount)) for i in Invoice)`) asks the database for the numbers
instead.
