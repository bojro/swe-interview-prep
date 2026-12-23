# Build from a prompt: per-prompt interviewer notes and follow-up questions (sealed)

For each prompt: how to answer the likely scoping questions, what tends to go wrong in AI-written versions
(so you know where to look), and follow-up questions for after the clock. Ask three or four follow-ups. One
of them must be an "explain this code" question about something the assistant wrote.

General follow-ups that fit every prompt:

- "Pick the function you are least sure about and explain it line by line."
- "Which change from the assistant did you reject or rewrite, and why?"
- "If you had another hour, what is the first thing you would do?"
- "What is one input that you think still breaks it?"
- "Show me one test and tell me what bug it would catch."

---

## Prompt 1: Task tracker

**Scoping answers.** Command names and output layout are their choice. Ids are integers that only go up. A
task with a due date of today is not overdue; yesterday is. Done tasks can stay done; reopening is optional.
One user, one file, no need to handle two copies of the program running at once.

**Where AI-written versions go wrong.**
- Ids computed as `len(tasks) + 1`, which reuses an id after a delete. The checklist forbids this. Test: add
  three, delete the second, add one more, and look at the new id.
- "Overdue" compared as strings or against a datetime with a time part, so a task due today shows as
  overdue.
- A corrupt or empty JSON file crashes on load.
- Errors print a message but still exit with code 0.
- Tests that write to the real data file instead of a temporary one, so running the tests wipes or pollutes
  the user's tasks.
- `argparse` set up with far more options than the checklist asks for.

**Follow-ups.**
1. "What does the JSON file look like after two adds and one done? Open it and walk me through it."
2. "How does your code decide the next id? What happens after a delete?"
3. "How do your tests control what 'today' is?"
4. "What happens if the program is stopped half way through writing the file? How could you make saving
   safer?" (Write to a temporary file, then rename.)
5. "The list is a Python list of dictionaries. With 100,000 tasks, which commands get slow, and what would
   you change?" (Lookup by id is a scan; a dictionary keyed by id fixes it. Loading everything for every
   command is the larger cost.)
6. "Where would a `priority` field go, and which functions would you touch?"

---

## Prompt 2: Expense splitter

**Scoping answers.** Equal shares among the listed people unless they reach the stretch goal. The payer may
or may not be among the sharers. Leftover cents from an uneven split go to specific people by a fixed,
stated rule (for example the first names in sorted order get one extra cent each); any rule is fine as long
as it is deterministic and the total is exact. "As few payments as is reasonable" means at most N minus 1;
the true minimum is not required.

**Where AI-written versions go wrong.**
- Floats for money, so balances come out as 3.3333333 and never sum to zero. The ground rules forbid it.
- Uneven splits rounded per person, so a cent is created or lost. Check that balances sum to exactly zero.
- The settle step pairs people in a way that can loop forever or leave a one-cent balance.
- A claim that the greedy method (largest debtor pays largest creditor) gives the fewest possible payments.
  It gives at most N minus 1, which is what was asked; the true minimum is a much harder problem. A good
  candidate knows which of the two they built.
- Name matching that treats "Ana" and "ana " as different people.

**Follow-ups.**
1. "Walk me through 10.00 split three ways in your code. Who gets the extra cent, and where is that decided?"
2. "Why are the amounts stored as whole cents? What goes wrong with 0.1 + 0.2?"
3. "Explain your settle step. Why does it always finish? Why is it never more than N minus 1 payments?"
   (Each payment brings at least one person to zero.)
4. "Is that the fewest possible payments? Can you think of balances where fewer would do?" (For example +5,
   +5, -5, -5 can be settled in two payments; a careless pairing might use three.)
5. "How did you check that the payments really settle everyone? Show me the test."
6. "Which data structure holds the balances, and why that one?"

---

## Prompt 3: Link shortener

**Scoping answers.** No accounts, no login. Codes of 6 to 8 letters and digits are fine. "Same address"
means the same string after trimming spaces; no need to normalise further. Storage is their choice of
SQLite or JSON; SQLite is the better answer for the visit count and they get credit for saying why. Only
`http` and `https` addresses are accepted.

**Where AI-written versions go wrong.**
- Links kept in a Python dictionary only, so they vanish on restart. The checklist requires persistence.
- Code generation with no check for a clash, or a code taken from a hash prefix with no plan for two
  addresses sharing it.
- The visit count is read, increased in Python and written back, which loses counts when two visits arrive
  together. With SQLite, `UPDATE links SET visits = visits + 1` avoids this.
- SQL built with string formatting instead of `?` placeholders. Ask about this whenever SQLite is used.
- A 404 or 400 that returns Flask's HTML error page instead of JSON.
- Redirecting to an address that was never validated, including `javascript:` addresses.
- Tests that use the real database file rather than a temporary one.
- A route like `/<code>` that also swallows `/links`, depending on the order and the pattern.

**Follow-ups.**
1. "Trace one request for me: I open the short address in a browser. Which function runs, what does it ask
   the database, and what goes back to the browser?"
2. "What is a 302, and how is it different from a 301? Which do you want here and why?" (301 is cached by
   browsers, so later visits would not be counted.)
3. "How are codes made? How many different codes can exist at your length? What happens on a clash?"
4. "Show me the line that puts user input into SQL. Why is it written that way?"
5. "Two people click the same link at the same moment. Is the count right afterwards?"
6. "Why does the same address give back the same code? Where is that enforced: in Python or by the
   database?"
7. "What would you need to change before putting this on the public internet?" (Abuse and rate limits,
   blocking internal addresses, real storage, logging.)

---

## Prompt 4: Log report

**Scoping answers.** A line is damaged if it does not have exactly five fields, or if the timestamp, status
or time cannot be parsed. Ties in the top five are broken by path in alphabetical order (or any fixed rule
they state). The median of an even count is the average of the two middle values. "Per hour" means per
calendar hour of the timestamp, and hours with no requests may be left out. The file fits in memory for
this exercise.

**Where AI-written versions go wrong.**
- Splitting the path on `?` is forgotten, or done after counting.
- The median is taken from an unsorted list, or the even case is wrong.
- The "five slowest" list is sorted as text, so 98 ranks above 1830.
- A damaged line raises an exception that ends the whole report, or is silently dropped without being
  counted.
- The generator and the report are written by the same assistant in one go, and the candidate has no
  independent idea of what the right numbers are. The hand-written test inputs in the checklist are the
  guard against this: check that the expected values in the tests were worked out by the candidate.
- An empty file divides by zero in the average.

**Follow-ups.**
1. "For this six-line input (give one), tell me the report before you run it. Now run it."
2. "Which data structure counts the paths? How do you get the top five out of it, and what does that cost
   for a million distinct paths?" (A dictionary of counts; sorting everything is N log N, a heap of size 5
   is cheaper. Either answer is fine if they can say which they used.)
3. "How did you decide a line is damaged? Show me a line that is nearly valid and what happens to it."
4. "Your generator wrote the test file. How do you know the report is right and not just consistent with
   the generator?"
5. "The file is 20 GB. What changes?" (Read line by line, keep counters and a small heap, and note that an
   exact median needs all the values or an approximation.)
6. "Where is the median computed? Walk me through it for four values."

---

## Prompt 5: Flashcard quiz

**Scoping answers.** A card is identified by its question text (trimmed, case kept or folded, their choice,
stated). If a question is edited, it counts as a new card. Progress for a card removed from the deck can be
kept or dropped; they should pick one and say so. "Today" must be controllable for testing and for the
demo. Exact text matching after trimming and case folding is enough.

**Where AI-written versions go wrong.**
- The scheduling logic is tangled up with `input()` and `print()`, so it cannot be tested without a person
  typing. The checklist asks for tests that need no typing, which forces a separation.
- Interval computed from the old box instead of the new one, or box 5 moved up to box 6.
- "Due" compared with datetimes that include the time of day, so a card reviewed yesterday evening is not
  due this morning.
- Progress saved only at the end of the session, so Ctrl+C loses everything. The checklist forbids this.
- Cards identified by row number, so inserting a row in the deck shifts everyone's progress.
- The deck file gets rewritten with progress columns, against the ground rules.
- Tests that call the real clock and pass or fail depending on the day.

**Follow-ups.**
1. "A card is in box 3 and I answer correctly today. Which box is it in, and on what date is it due next?
   Show me the code that decides that."
2. "How is the quiz logic separated from reading the keyboard? Show me a test that proves a wrong answer
   sends a card to box 1."
3. "How do you set 'today' in the demo? How do the tests do it?"
4. "What identifies a card in the progress file? What happens if I fix a typo in a question?"
5. "I press Ctrl+C after three cards. What is on disk? Show me."
6. "Which data structure holds the due cards for a session, and in what order are they asked?"
7. "If the deck had 50,000 cards, what would be slow at start-up?"
