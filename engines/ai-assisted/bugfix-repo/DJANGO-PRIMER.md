# Django for the repo task, in 30 minutes

Every example is from this drill's own code. You will not build anything. You will read a failing test,
follow a URL to a function, and make a small change. That needs five things: the request path, reading
input, returning a status, loading and saving a record, and reading a test. Nothing else.

If you know Java: a Django "view" is a controller method, a "model" is an entity class, `urls.py` is the
route table, and the ORM plays the role of a repository.

## 1. The path a request takes (always the same files)

```
parcelhub/urls.py   ->   hub/urls.py              ->   hub/views.py            ->   hub/models.py
"api/" prefix            "parcels/<int:parcel_id>/"    def get_parcel(request,      class Parcel(models.Model)
                         maps to views.get_parcel      parcel_id): ...
```
Open `hub/urls.py`. Each line is `path("some/url/", views.function_name)`. A test that calls
`/api/parcels/42/` is hitting the view named on the `parcels/<int:parcel_id>/` line. `<int:parcel_id>` becomes
the keyword argument `parcel_id` on the view. That is the whole routing system.

## 2. A view, annotated (from `hub/views.py`)

```python
@csrf_exempt                      # ignore; lets tests POST without a CSRF token
@require_POST                     # any other method gets 405 automatically
def create_account(request):
    data = _body(request)                                    # helper: json.loads(request.body)
    if data is None or not data.get("email"):                # validate the input first
        return JsonResponse({"error": "email is required"}, status=400)
    if Account.objects.filter(email=data["email"]).exists(): # does a row like this already exist?
        return JsonResponse({"error": "email already registered"}, status=409)
    account = Account.objects.create(email=data["email"])    # INSERT a new row
    return JsonResponse(_account_json(account), status=201)  # 201 = created
```
What to notice:
- Input: `request.GET.get("q")` for `?q=` query params; `json.loads(request.body)` for a JSON body.
- Output: `JsonResponse(dict, status=N)`. No status means 200. That is how every status code in the tests is
  produced.
- A view with an id in its URL receives it as an argument: `def get_account(request, account_id)`.
- The three ORM calls you will meet most:
  - `Model.objects.filter(field=value).first()` -> one object, or `None` if there is no match
  - `Model.objects.get(id=x)` -> one object, or it RAISES `Model.DoesNotExist` if there is no match. An
    exception nobody catches turns the request into a 500.
  - `obj.field = value; obj.save()` -> persist a change. Changing the Python object alone writes nothing to
    the database; `.save()` does.
- Queries: `.filter(title__icontains=q)` is a case-insensitive contains, `__contains` is case-sensitive on
  most databases. `.filter(status="shipped")` is an exact match. `.order_by("id")`. `.exists()`.
- Related records: `parcel.owner` gives the Account object through the ForeignKey. `parcel.owner_id` is just
  the number.

## 3. A test, annotated (from `hub/tests.py`)

```python
class AccountTests(TestCase):                        # each test runs on a fresh empty database
    def test_duplicate_email_returns_409(self):      # <- the test NAME is the spec. Read these first.
        Account.objects.create(email="a@example.com")                             # arrange
        resp = post_json(self.client, "/api/accounts/", {"email": "a@example.com"})  # self.client = fake browser
        self.assertEqual(resp.status_code, 409)                                   # assert
```
A `setUp(self)` method, when a class has one, runs before EVERY test in that class.

Reading a failure: the output names the test and the assertion line. `AssertionError: 402 != 200` means the
view returned 402 where the test wanted 200. Find the URL the test called in `hub/urls.py`, open that view,
and find every place that returns 402. Then ask what the README and the test name say should happen for
this input.

`ERROR` instead of `FAIL` means an exception escaped the view, and the traceback tells you the exact line.

## 4. Running things

```
./run.sh test                               # whole suite, verbose
./run.sh test hub.tests.ShippingTests       # one class
./run.sh test hub.tests.AccountTests.test_duplicate_email_returns_409   # one test
```
In the real browser IDE the equivalents are the Run Tests button and the Terminal (`python manage.py test`).
The README lists the same commands without `run.sh` for Windows.

## 5. The 60-minute protocol

```
0-5    README. Then EVERY test name in the test file. Mark the ones the README did not mention.
5-15   Run the suite once. Write down each failing test. Pick the simplest.
15-50  One at a time: read the test -> URL -> hub/urls.py -> view -> any helper the view calls.
       Smallest edit that matches the spec. Re-run that test. Next.
50-58  Full suite, final run. Leave margin; the real sandbox is slow.
58-60  Hands off. What is saved is what gets graded.
```
Never: edit a test, refactor, rename, add a feature, touch a file no failing test led you to.

## 6. Using the assistant

In the real assessment every prompt is logged and can be reviewed, and the assistant is guarded: it explains
and helps you locate, and it refuses to write the fix. This drill's assistant behaves the same way.

Good prompts:
- "Which view handles POST /api/accounts/<id>/fund/, and which lines decide between 200 and 400?"
- "This test ends in ERROR with DoesNotExist. What does that exception mean and where is it raised?"
- "In Django, what is the case-insensitive version of title__contains?"

Bad prompts: "fix the bugs", "write the view", pasting the whole file and asking what is wrong.

## 7. If the stack offered is not Django

Same method, different words. Flask: `@app.route("/x", methods=["POST"])`, `request.get_json()`,
`jsonify(...), 404`. Express: `router.post("/x", (req, res) => ...)`, `req.body`,
`res.status(404).json({...})`, Mongoose `Model.findById`, `await doc.save()`. Spring Boot: `@PostMapping("/x")`,
`@RequestBody`, `ResponseEntity.status(404).body(...)`, `repository.findById(id).orElse(null)`,
`repository.save(obj)`. Tests are still the spec; routes still name the handler.

## 8. Two habits that find most small bugs

- Compare each condition with the exact wording of the spec. "At or above", "at least", "exactly", "rounded
  up" and "case-insensitive" each mean one specific thing in code. The README, the docstrings and the test
  names are the spec.
- A bug is not always in the function the URL points at. Follow the calls.
