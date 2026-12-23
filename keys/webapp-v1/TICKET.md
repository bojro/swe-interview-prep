# Ticket: three things the lending desk needs

From: Odile (runs the desk on Saturdays)
To: engineering

Thanks for picking these up. Lending and returning work fine, but three things keep costing
us time at the desk. They are in the order I need them. I do not expect all three in one
sitting, so please finish one properly before starting the next.

## 1. A list of what is overdue, so I know who to call

Every Saturday morning I go down the tool list by eye looking for the red rows, then open
each tool to see who has it. I want one place that gives me every loan that is late, worst
first, with the tool and the person on it. An endpoint is enough for now; the reminder
sheet will read from it.

Acceptance criteria:
- `GET /api/loans/overdue` returns a JSON list with one entry per loan that is still out
  and past its due date.
- A tool that is due today is not late yet. A tool that came back late is not on the list
  once it is back.
- Longest overdue first.
- Each entry has everything `POST /api/loans` already returns for a loan (so it includes
  the tool's tag and name and the member's name and email), plus `days_overdue`, a whole
  number.
- When nothing is overdue the answer is `[]` with status 200.
- `?category=power` narrows the list to tools in that category.
- Tests for the rules above.

## 2. A note about the tool's condition when it comes back

When someone brings a tool back with a problem ("blade is chipped", "missing the 10 mm
socket") we tell each other with a sticky note that falls off the shelf. I want to type a
short note when I mark a tool as returned, and to see past notes in the tool's loan
history, so whoever lends it next knows what they are handing over.

Acceptance criteria:
- The return form on the tool page has an optional note field. Returning a tool with a
  note saves the note with that loan.
- The loan history table on the tool page shows each loan's note.
- No note, or a note that is only spaces, is stored as "no note" rather than as empty
  text. Spaces around a note are trimmed.
- A note longer than 200 characters is refused with a message on the page, and the tool
  stays out.
- Loans in the JSON responses carry the note as `return_note` (`null` when there is none).
- The sample data has at least two returned loans with notes, so the page has something to
  show once the database is rebuilt.
- Tests for saving and showing a note, the blank note and the long note.

## 3. Nobody with an overdue tool borrows another

We have a couple of members who keep a tool for weeks and then come in for the next one.
New rule from the committee: a member who has any tool overdue cannot borrow anything
until it is back.

Please write the test for this first, show me that it fails, and then make it pass. We
were burned last year by a rule that was "done" and that nobody had checked.

Acceptance criteria:
- Lending to a member who has an overdue tool is refused, with a message that names the
  member and says they have an overdue tool.
- The rule holds everywhere a loan can be made: the form on the tool page shows the
  message, and `POST /api/loans` answers 409 with it.
- Due today is not overdue. A late return does not count against the member once the tool
  is back.
- `GET /api/members/<id>` gains `can_borrow`: `false` when the member is blocked for any
  reason (an overdue tool, or already three tools out), otherwise `true`.
- A failing test written before the change, then tests for the edge cases above.

If there is time after these: I would like to hear what you would change so that this
still works when we have a few thousand tools and four desks lending at the same time.
