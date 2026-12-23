# Ticket: three things the events team needs before the holiday season

From: Dana (events operations)
To: engineering

Hi! Thanks for taking these on. The site works fine for looking things up, but right now
every ticket sale is me typing rows into the database by hand, and the venue managers
keep asking me for lists I have to build in a spreadsheet. Here is what would make the
biggest difference, in the order I need them.

## 1. Let people buy tickets, and never oversell a room

We need a way for the box-office page (and later the public site) to buy tickets for an
event. The buyer gives their name, their email, and how many seats they want. If we have
already met the attendee (same email), it should attach to their existing record instead
of making a duplicate person.

The important part: we can NEVER sell more seats than the venue holds. The Sourdough
workshop at the Depot is full right now, and last month we had 14 people show up for 12
chairs because two sales happened at the same time. If there are not enough seats left
for the whole request, refuse the whole thing, do not sell "some of them".

Acceptance criteria:
- `POST /api/events/<id>/tickets` with JSON `{"name": ..., "email": ..., "quantity": ...}`.
- On success: respond `201` with the tickets that were created and the event's updated
  `remaining` count.
- A buyer whose email we already have is reused (match on email, ignore letter case and
  surrounding spaces); a new email creates a new attendee.
- If `quantity` is more than the seats left, respond `409` with a message that says how
  many seats are left, and create nothing.
- Missing or blank name/email, a `quantity` that is not a whole number of at least 1, or
  an event that does not exist, must come back as a clear `4xx` with an error message
  (not a server error).
- Buying for an event that already happened is refused.
- Either all the requested tickets are created or none are, even if something goes wrong
  halfway through.
- Tests for the success case, the "not enough seats" case, and the bad-input cases.

## 2. A guest list per event, and a file I can hand to the door staff

Venue managers want to see who is coming to an event. On the event page, link to a guest
list that shows each attendee once with their name, email, how many tickets they hold, and
when they first bought. Sort by name. Cancelled tickets should not appear (if all of
someone's tickets are cancelled, they are not on the list).

The door staff print this, so I also need the same list as a CSV file I can download.

Acceptance criteria:
- `GET /events/<id>/attendees` renders an HTML page with the columns above, sorted by name,
  and a link to the event page. An event with no attendees shows a friendly "no one yet"
  message rather than an empty table.
- `GET /events/<id>/attendees.csv` returns the same rows as a CSV download (`text/csv`,
  with a `Content-Disposition` header so the browser saves it as a file named after the
  event). Header row: `name,email,tickets,first_purchase`.
- Unknown event: 404 for both.
- Tests for both views, including the "cancelled tickets are excluded" rule and the
  per-attendee ticket count.

## 3. Send attendees a reminder email, and do not give up on the first hiccup

The day before an event I email every attendee a reminder by hand. I want a button (an
endpoint is fine for now; the button can come later) that sends a reminder to everyone
holding a confirmed ticket for the event, one email per attendee even if they hold several
tickets.

Our email provider is flaky: maybe one in four sends times out. Right now when that
happens, I just click send again for that person. The system should do that on its own:
try again a couple of times before giving up on someone, and then tell me who it could
not reach so I can call them.

Engineering note: there is already a mail client in the app (`app/mailer.py`, available as
`current_app.mailer`); use that rather than writing your own. It raises `MailSendError`
when a send fails.

Acceptance criteria:
- `POST /api/events/<id>/reminders` sends one email per attendee with a confirmed ticket.
  Subject mentions the event title; body mentions the venue and start time.
- Each send is retried up to 3 attempts total before counting as failed. A send that
  succeeds on a retry counts as sent.
- Respond `200` with `{"sent": <n>, "failed": [<email>, ...]}`. If any failed, the status
  code is still `200` (partial success is normal here) but the failed list tells me who.
- An event with no confirmed attendees returns `{"sent": 0, "failed": []}`.
- Tests that prove the retry: one that succeeds after a forced failure, and one where an
  address fails all attempts and ends up in `failed`.

If there is time after these: I would love to hear how you would make the guest list and
reminders hold up when we have hundreds of events and thousands of attendees.
