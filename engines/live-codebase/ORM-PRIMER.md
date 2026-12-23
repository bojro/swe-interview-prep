# ORM, from zero

A 20-minute primer for anyone who has not used a database from Python before. Read it before your first
storefront or web-app drill. It teaches SQLAlchemy 2.0 in plain language, using one small made-up example
(a hiking club's list of trails). The last section maps the same ideas onto the other two ORMs used in the
web-app drills (Pony and peewee). Each web-app repo also ships a `DOCS-OFFLINE.md` with the exact calls for
its ORM.

If you know Java: an ORM does what JPA / Hibernate does. A model is an `@Entity` class, the session is the
`EntityManager`, and `commit()` is the end of a transaction.

## 1. The problem an ORM solves

Your Python program has data in memory: a list of users, a cart, an order. When the program stops, that data
is gone. To keep it, you save it to a **database**.

A database is a set of **tables**. A table is like a spreadsheet: each **row** is one thing (one trail), each
**column** is one piece of information about it (its name, its length).

`hiking_trail` table:

| id | name | region | length_km |
|---|---|---|---|
| 1 | ridgeback | North fells | 14 |
| 2 | fernway | Lower valley | 6 |
| 3 | saltmarsh | | 9 |

To talk to a database you use a language called **SQL**:

```sql
SELECT * FROM hiking_trail WHERE name = 'fernway';
```

Writing SQL strings inside Python is clunky and easy to get wrong. So there is a translator: you write
ordinary Python, and it writes the SQL for you. That translator is an **ORM** (Object-Relational Mapper).

The whole idea in one table:

| In the database | In Python, thanks to the ORM |
|---|---|
| a table (`hiking_trail`) | a class (`Trail`) |
| a row (fernway's row) | an object (`fernway`) |
| a column (`name`) | an attribute (`fernway.name`) |
| a link between tables | a **relationship** attribute (`fernway.waypoints`) |

## 2. Declaring a model: the class that IS the table

A **model** is a Python class that describes one table. Read this line by line; the comments are the
explanation.

```python
class Base(DeclarativeBase):     # boilerplate: every model inherits from Base
    pass

class Trail(Base):
    __tablename__ = "hiking_trail"                    # the real table's name

    id: Mapped[int] = mapped_column(primary_key=True) # column "id", an integer, the unique key
    name: Mapped[str] = mapped_column(String(30))      # column "name", text up to 30 chars, required
    region: Mapped[Optional[str]]                      # column "region", text, CAN be empty (Optional)
    length_km: Mapped[int]                             # column "length_km", a whole number, required

    waypoints: Mapped[List["Waypoint"]] = relationship(back_populates="trail")
    # ^ NOT a column. A shortcut: trail.waypoints gives you this trail's Waypoint objects.

class Waypoint(Base):
    __tablename__ = "waypoint"

    id: Mapped[int] = mapped_column(primary_key=True)
    label: Mapped[str]
    trail_id: Mapped[int] = mapped_column(ForeignKey("hiking_trail.id"))
    # ^ the real column that links a waypoint to a trail: "this waypoint belongs to trail #N"

    trail: Mapped["Trail"] = relationship(back_populates="waypoints")
    # ^ NOT a column. Shortcut the other way: waypoint.trail gives you the Trail object.
```

**How to read any model in 20 seconds:** ask three questions.

1. **What columns?** Each `Mapped[...]` line with a plain type.
2. **What rules?** `primary_key=True` (unique id, assigned automatically), `unique=True` (no duplicates; a
   duplicate makes the database refuse and Python raises `IntegrityError`), `Optional` or `nullable=True`
   (may be empty), otherwise required.
3. **What does it link to?** Any `ForeignKey(...)` column, and the `relationship(...)` attribute that goes
   with it.

You may also see the older style `name = Column(String(30), nullable=False)`. Same meaning, older syntax.

## 3. The session: a draft you have to save

You never talk to the database directly. You talk to a **session**. Think of it as a **draft**:

| You write | What it does |
|---|---|
| `session.add(obj)` | put a NEW object in the draft |
| `obj.name = "x"` | change an object (the session notices automatically) |
| `session.delete(obj)` | mark an object for deletion |
| `session.commit()` | **actually write the whole draft to the database** |
| `session.rollback()` | throw the draft away (used after an error) |
| `session.refresh(obj)` | reload an object from the database (for example to see its new `id`) |

**Rule 1: nothing reaches the database until `commit()`.** Change an object, forget to commit, and the change
quietly disappears when the request ends. The response can still look right, because it was built from the
object in memory.

Where the session comes from depends on the framework. You do not create it; you use the one you are handed:

```python
# FastAPI: the route receives it as a parameter
@router.post("/orders", status_code=201)
def create_order(body: OrderIn, db: Session = Depends(get_db)):   # db IS the session
    ...

# Flask with Flask-SQLAlchemy: a global
db.session.add(trail)
db.session.commit()
```

## 4. Creating rows

```python
with Session(engine) as session:           # in an existing app this is already set up for you
    fernway = Trail(name="fernway", region="Lower valley", length_km=6,
                    waypoints=[Waypoint(label="Old mill")])
    saltmarsh = Trail(name="saltmarsh", length_km=9)

    session.add_all([fernway, saltmarsh])   # put both in the draft
    session.commit()                        # NOW the INSERTs happen
```

What the ORM sent to the database, only at `commit()`:

```sql
INSERT INTO hiking_trail (name, region, length_km) VALUES ('fernway', 'Lower valley', 6)
INSERT INTO hiking_trail (name, region, length_km) VALUES ('saltmarsh', NULL, 9)
INSERT INTO waypoint (label, trail_id) VALUES ('Old mill', 2)
COMMIT
```

Notice two things. You never set `id`: the database assigned it (ridgeback was already row 1, so fernway
became row 2). And you never set `trail_id` on the waypoint: the relationship filled it in because you put
the waypoint inside fernway's `waypoints` list.

## 5. Reading rows

Reading is always two steps: **build a query**, then **run it**.

```python
stmt = select(Trail).where(Trail.name == "fernway")   # 1. BUILD: "trails named fernway" (nothing runs yet)
fernway = session.scalars(stmt).first()                # 2. RUN: send it, get back Trail objects, take the first
print(fernway.region)                                   # 'Lower valley', a normal attribute
```

The calls you will actually see:

| Python | Means |
|---|---|
| `session.get(Trail, 2)` | the row with id 2, or **None** |
| `session.scalars(select(Trail)).all()` | every trail, as a list |
| `select(Trail).where(Trail.length_km > 8)` | filter (WHERE) |
| `.where(A).where(B)` | both conditions (AND) |
| `.order_by(Trail.name)` / `.order_by(Trail.id.desc())` | sort / sort descending |
| `.limit(10)` | first 10 only |
| `.offset(n).limit(size)` | skip n rows, then take `size` (the basis of pagination) |
| `.where(Product.name.ilike(f"%{q}%"))` | case-INsensitive contains (`like` is case-sensitive) |
| `session.scalars(stmt).first()` | first result, or **None** |
| `session.scalars(stmt).one()` | exactly one result, else an error |
| `select(func.count()).select_from(Trail)` | count rows |

**Rule 2: `get()` and `first()` return None when nothing matches.**

```python
product = session.get(Product, product_id)
product.price        # if product_id doesn't exist: None.price -> crash -> 500 Internal Server Error
```

The usual handling is a check right after the lookup:

```python
product = session.get(Product, product_id)
if product is None:
    raise HTTPException(status_code=404, detail="product not found")   # FastAPI
    # Flask: abort(404)
```

Older code and many Flask apps use a different-looking syntax that means the same things:

| Older style | Modern (2.0) style |
|---|---|
| `session.query(Trail).all()` | `session.scalars(select(Trail)).all()` |
| `session.query(Trail).filter(Trail.length_km > 8)` | `select(Trail).where(Trail.length_km > 8)` |
| `Trail.query.filter_by(name="fernway").first()` | `...where(Trail.name == "fernway")...first()` |
| `session.query(Trail).get(2)` | `session.get(Trail, 2)` |

## 6. Changing and deleting rows

You change an object like any Python object. The session notices; `commit()` sends the UPDATE.

```python
fernway = session.get(Trail, 2)
fernway.region = "Upper valley" # just a normal attribute change
session.commit()                # ORM sends: UPDATE hiking_trail SET region='Upper valley' WHERE id=2
```

Deleting:

```python
session.delete(saltmarsh)
session.commit()                # ORM sends: DELETE FROM hiking_trail WHERE id=3
```

**Derived values go stale.** Some columns are calculated from other rows, for example a stored total computed
from line items. Changing a line does **not** update the stored total by itself. Some piece of code has to
recompute it before the commit.

## 7. Errors and rollback

If a write breaks a table rule (a duplicate in a `unique` column, a required column left empty, a link to an
id that does not exist), the database refuses and Python raises `IntegrityError`. The usual handling:

```python
try:
    session.add(Customer(email=email))
    session.commit()
except IntegrityError:
    session.rollback()                                   # clean up the failed draft
    raise HTTPException(status_code=409, detail="email already registered")   # 409 = Conflict
```

**Rule 3: an `except` block that does not raise lets the code carry on.** If an error is caught, cleaned up
after, and then nothing is raised or returned, execution continues with the next line as if nothing had
happened. When you read a `try/except`, always ask what runs after it on the failure path.

## 8. Relationships, lazy loading, and the N+1 problem

Relationships let you walk from one object to its linked objects with no SQL:

```python
for waypoint in fernway.waypoints:   # all of fernway's waypoints
    print(waypoint.label)
print(waypoint.trail.name)            # back the other way: the waypoint's trail
```

There is a cost. The ORM fetches linked rows only when you touch them, one query each time. This is called a
**lazy load**. Inside a loop, it multiplies:

```python
orders = session.scalars(select(Order)).all()    # 1 query: all orders
for order in orders:
    print(order.customer.name)                   # +1 query PER order
# 100 orders = 101 queries. This is the "N+1 problem".
```

The fix is to tell the ORM to fetch the linked rows up front:

```python
stmt = select(Order).options(selectinload(Order.customer))   # 2 queries total, however many orders
```

`joinedload` works too: it fetches both in a single JOIN. `selectinload` suits collections; `joinedload`
suits a single linked object.

## 9. Symptom to cause, for ORM code in general

| What you observe | Common cause | Usual remedy |
|---|---|---|
| a change "didn't stick" when you fetch again | no `commit()` after the change | commit in the layer that owns the transaction |
| a 500 where a 404 was expected | no `None` check after `get()` / `first()` | check, then return 404 |
| success where an error status was expected | an exception was caught and not re-raised | re-raise, or let it propagate |
| far more queries than rows justify | N+1 lazy loading | eager loading (`selectinload`, `joinedload`) |
| a stored total is wrong after an update | a derived value was not recomputed | call the recompute before committing |

This table is general knowledge about ORM code, not a description of any drill in this kit.

## 10. The same ideas in the three ORMs used here

| Idea | SQLAlchemy 2 / Flask-SQLAlchemy | Pony ORM | peewee |
|---|---|---|---|
| Model | class with `Mapped[...]` columns (Flask-SQLAlchemy: the class inherits `db.Model`; older code writes `db.Column`) | `class Trail(db.Entity)` with `Required`, `Optional`, `Set` | `class Trail(BaseModel)` with `CharField`, `ForeignKeyField` |
| Unit of work | a `Session`; Flask-SQLAlchemy: `db.session` | `with db_session:` or `@db_session`; commits on normal exit, rolls back on an exception | autocommit per statement; `with db.atomic():` groups statements into one transaction |
| Get by id | `session.get(Trail, 2)` gives None if missing | `Trail[2]` raises `ObjectNotFound`; `Trail.get(id=2)` gives None | `Trail.get_by_id(2)` raises `DoesNotExist`; `Trail.get_or_none(Trail.id == 2)` gives None |
| Filter | `select(Trail).where(Trail.length_km > 8)` | `select(t for t in Trail if t.length_km > 8)` | `Trail.select().where(Trail.length_km > 8)` |
| Create | `session.add(Trail(...)); session.commit()` | `Trail(...)` inside a `db_session` | `Trail.create(...)` |
| Update | set attributes, then `commit()` | set attributes inside a `db_session` | set attributes, then `obj.save()` |
| Case-insensitive match | `.ilike("%x%")` | `"x" in t.name.lower()` | `Trail.name ** "%x%"` |
| Count / aggregate | `func.count()`, `.group_by(...)` | `count(...)`, `avg(...)` inside `select` | `fn.COUNT(...)`, `.group_by(...)` |
| Avoid N+1 | `selectinload`, `joinedload` | select the related attributes in one generator, or `.prefetch(...)` | `.select(A, B).join(B)` or `prefetch(...)` |

## 11. Check yourself (answers below)

1. Write one line that fetches the Trail with id 7.
2. Write the query for "all products cheaper than 500, most expensive first."
3. A route does `order.status = "cancelled"` and returns 200, but fetching the order again shows the old
   status. Why?
4. `GET /products/999` (no such product) returns 500 instead of 404. What is missing?
5. A model has `email: Mapped[str] = mapped_column(unique=True)`. What happens on a second signup with the
   same email, and what status should the route return?
6. A "list all carts with their items" endpoint is slow and runs one query per cart. What is happening and
   what is the one-line fix?

**Answers.**
1: `session.get(Trail, 7)`.
2: `session.scalars(select(Product).where(Product.price < 500).order_by(Product.price.desc())).all()`.
3: no `session.commit()` after the change.
4: a `None` check after the lookup, returning 404.
5: the database refuses and Python raises `IntegrityError`; the route should roll back and return 409 Conflict.
6: N+1: each cart's `items` is lazy-loaded with its own query; add `.options(selectinload(Cart.items))` to
the query.
