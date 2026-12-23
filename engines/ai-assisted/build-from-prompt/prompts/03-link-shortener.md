# Prompt 3: Link shortener (tiny web service)

## The prompt

Build a small link-shortening service that runs on your own machine. Someone sends it a long web address
and gets back a short code. Visiting the short address sends the browser on to the long one. The service
remembers its links after a restart and can report how many times each one was used.

## Ground rules

- Python 3. Use Flask (`pip install flask` in a virtual environment) and either SQLite from the standard
  library or a JSON file for storage. Nothing else.
- Run it on any free local port, for example http://127.0.0.1:5055 (on a Mac, port 5000 is often taken by
  the system). State the port in your plan.
- You should be able to show every behaviour with `curl` or a browser.

## Acceptance checklist (you demo each line at the end)

1. `POST /links` with JSON `{"url": "https://example.com/some/long/path"}` returns status 201 and JSON
   containing a short `code` and the full short address.
2. `GET /<code>` answers with a redirect (status 302) to the original address.
3. An unknown code answers 404 with a JSON error message, not an HTML error page or a traceback.
4. A `url` that is missing, empty, or does not start with `http://` or `https://` answers 400 with a
   message that says what was wrong.
5. Shortening the same address twice gives back the same code instead of making a second one.
6. `GET /links/<code>` returns JSON with the original address, when it was created, and how many times it
   has been visited. The count goes up by one on each redirect.
7. Links and counts are still there after you stop and restart the service.
8. At least four automated tests using Flask's test client, covering create, redirect, the 404 and one 400.

## Stretch goals (only if the checklist is done and verified)

- Let the caller ask for a custom code, and answer 409 if it is taken.
- A plain HTML page with a form that creates a link and shows the result.
- `GET /links` listing all links, most visited first, with paging.
- Links that expire after a number of days.

## Things to decide (and say out loud)

How codes are generated and what happens if two addresses would get the same code. How long a code is and
how many links that allows. Where the visit count is stored and what happens if two visits arrive at once.
