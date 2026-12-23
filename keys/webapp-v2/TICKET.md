# Ticket: catalogue search, author pages, PayLane payments

From: Priya (product)
To: web team

Three things customers and the ops team keep asking for. In priority order; the first two
are quick wins, the third unblocks ops. Please keep the existing pages working.

## 1. Search the catalogue

Customers type "tolstoy" or "WAR AND PEACE" and we show nothing because the page only lists
everything in alphabetical order. We need a search that works the way people type.

Acceptance criteria
- `GET /api/books/search?q=<text>` returns books whose title OR author name contains the
  text, ignoring letter case. `q=the` finds "The Dispossessed" and "Love in the Time of Cholera";
  `q=austen` finds all three Jane Austen books.
- Results are paginated: `page` (default 1) and `per_page` (default 10, maximum 50). The
  response carries the items for that page plus `page`, `per_page`, `total` (matching books
  across all pages) and `pages` (how many pages there are). Items use the same shape as
  `GET /api/books/<id>`.
- A `q` that matches nothing returns an empty `items` list with `total` 0, not an error.
- A missing or blank `q` lists every book (paginated). Bad `page`/`per_page` values (zero,
  negative, not a number) come back as 400 with a message, not a crash.
- Results are ordered by title so pages are stable.

## 2. An author page

Every book page says "by Toni Morrison" but there is nowhere to click. Readers want to see
everything we have by an author and how well it is reviewed.

Acceptance criteria
- `GET /authors/<id>` is an HTML page showing the author's name, country and bio, then a
  table of their books (title linking to the book page, year, price, stock, number of reviews,
  average rating per book) and the author's overall average rating across all their reviews.
- Books with no reviews show a dash, not an error, and an author with no books gets a
  friendly empty state.
- The author name on the book page and in the books table links to the author page.
- Unknown author id is a 404.

## 3. PayLane payment events

Ops currently marks orders paid by hand from the PayLane merchant console. PayLane can push
payment events to us instead. The order should flip to `paid` on its own.

From PayLane's integration guide, as their support agent sent it to me:

> We POST JSON to your endpoint. Every event has a unique `id` (string, starts with `evt_`),
> a `type` (`payment.succeeded` or `payment.failed`), and a `data` object with `order_id`
> (your order number) and `amount` (the charged amount as a string, e.g. "27.98").
>
> We sign each request: the `X-PayLane-Signature` header is the hex HMAC-SHA256 of the raw
> request body using your shared secret. Reject anything that does not verify.
>
> We retry delivery until we get a 2xx, so the same event id can arrive more than once.
> Handle duplicates gracefully.

Ops already saved our shared secret in the app config as `PAYMENT_WEBHOOK_SECRET`.

Acceptance criteria
- `POST /webhooks/paylane` accepts the event. A valid `payment.succeeded` for a pending order
  marks it `paid` and returns 200. A `payment.failed` leaves the order pending and returns 200
  (we still want to know it was received).
- A missing or wrong signature is rejected with 401 and nothing changes.
- The same event id delivered twice is acknowledged with 200 the second time and does not
  process the order again or error. Different events for the same order are fine.
- An event whose `order_id` does not exist is a 404. A body that is not valid JSON or is
  missing `id`/`type`/`data` is a 400.
- Paid orders can no longer be cancelled (that already holds; keep it that way).
- Tests for the happy path, the bad signature, and the duplicate.
