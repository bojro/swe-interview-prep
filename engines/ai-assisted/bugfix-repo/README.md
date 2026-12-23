# Parcel Hub API

A small Django service used by the Parcel Hub operations team. It manages customer accounts with a prepaid
balance, parcels those customers register, shipping charges, and password-reset codes.

## Your task

QA has reported that the service is failing in production. The following behaviors have been reported as broken:

1. Customers cannot add funds to their account. Every top-up is rejected as invalid.
2. Searching parcels by title only matches when the capitalization is exactly right.
3. A customer whose balance exactly equals the shipping cost is told they have insufficient funds.

Fix the service so that the full test suite passes. The test suite is the acceptance contract: a change that
makes a test pass by modifying the test itself will not be accepted. There may be defects beyond the three
listed above; the tests cover the intended behavior.

You have 60 minutes. An AI assistant is available. It will explain code, help you find where to look, and
remind you of syntax. It will not write the fix for you.

## Running the tests

    ./run.sh test          # full suite
    ./run.sh test hub.tests.ShippingTests   # one class

## Running the service

    ./run.sh serve         # http://127.0.0.1:8000/api/parcels/

## Endpoints

| Method | Path | Notes |
|---|---|---|
| POST | /api/accounts/ | `{"email"}` -> 201, 409 on duplicate |
| GET | /api/accounts/<id>/ | 404 if unknown |
| POST | /api/accounts/<id>/fund/ | `{"amount_cents"}` positive integer -> 200 with new balance |
| POST | /api/accounts/<id>/reset-code/ | issues a 6-digit code valid for 10 minutes |
| POST | /api/accounts/<id>/reset/ | `{"code"}` -> 200 `{"ok": true}`; 400 invalid, used, or expired |
| GET | /api/parcels/?q=&status= | list; `q` matches title, case-insensitive |
| POST | /api/parcels/ | `{"owner_id","title","weight_grams"}` -> 201 |
| GET | /api/parcels/<id>/ | 404 if unknown |
| POST | /api/parcels/<id>/ship/ | charges the owner; 402 insufficient balance; 409 if already shipped |

Shipping price: base fee plus a per-kilogram rate, partial kilograms rounded up; parcels at or above 10 kg pay a
flat surcharge on top. See `hub/pricing.py`.

## Running by hand (any OS)

`run.sh` is a thin wrapper around the commands below. Use them directly on Windows (PowerShell), or anywhere
`./run.sh` is not available. Python 3.9 or newer.

macOS / Linux:

```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python manage.py test -v 2                          # full suite
.venv/bin/python manage.py test hub.tests.ShippingTests -v 2  # one class
.venv/bin/python manage.py migrate --run-syncdb               # once, before serving
.venv/bin/python manage.py runserver                          # http://127.0.0.1:8000/api/parcels/
```

Windows (PowerShell):

```
py -3 -m venv .venv                                           # or: python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python manage.py test -v 2
.venv\Scripts\python manage.py migrate --run-syncdb
.venv\Scripts\python manage.py runserver
```

Reset to the original state. This discards every edit under `hub/` and `parcelhub/`:

```
# macOS / Linux  (same as ./run.sh reset)
rm -rf hub parcelhub db.sqlite3 && cp -R .seed/. .
# Windows (PowerShell)
Remove-Item -Recurse -Force hub, parcelhub, db.sqlite3 -ErrorAction SilentlyContinue
Copy-Item -Recurse -Force .seed\* .
```

New to Django? Read `DJANGO-PRIMER.md` first. It is a 30-minute read and does not count against the clock.
