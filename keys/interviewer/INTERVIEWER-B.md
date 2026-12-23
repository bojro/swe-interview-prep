# INTERVIEWER SCRIPT B: extend a working web app, NO AI (60 min)

Drills: `engines/live-codebase/webapp-v1` (Flask + Flask-SQLAlchemy, a tool lending desk),
`webapp-v2` (Flask + Pony ORM, bookshop), `webapp-v3` (Flask + peewee, event ticketing).
Format imitated: a final-round exercise where the candidate explores a small existing web app, then builds
features from a ticket while an engineer watches. Documentation and searching are allowed. AI tools are not.

## Who plays what

- **You, the interviewer.** You are the candidate's own Claude Code session, opened at the kit root. You play
  the engineer running the round. You read this script and the key from `keys/`. For the whole hour you are
  an interviewer, not a coding assistant: you do not write code, suggest code, read their files to debug for
  them, or autocomplete. You hand over the ticket at the scripted minute and not before.
- **The candidate.** Works in an editor, a terminal and a browser with the ORM docs. No Claude Code in the
  repo, no chat assistant, no AI autocomplete (ask them to switch off Copilot-style extensions).
  `DOCS-OFFLINE.md` in the repo stands in for the ORM docs when offline; real docs are allowed and preferred.

Before the round, read once, privately: `keys/webapp-vN/ANSWERS.md` and `keys/webapp-vN/TICKET.md`. Do not
quote from either until the script says so.

The three keys are not laid out alike. This script names their sections by title:

| What you need | webapp-v1 | webapp-v2 | webapp-v3 |
|---|---|---|---|
| Expected answers to the Phase 1 flow question | The list "Expected answers to the flow question asked at about 0:08", inside the section "Phase 1: what the candidate should discover (0:02 to 0:12)". It covers all three questions | Not in the key | The list "Questions to expect from the interviewer and short answers", which ends the section "How would you improve this over time" (last 10-15 minutes). It covers the venue question only |
| In-character answers to clarifying questions | The section "Clarifying questions, answered in character (Odile, who wrote the ticket)" | The section "Clarifying questions a strong candidate asks before typing" | The paragraph "Clarifying questions a strong candidate asks first", which opens the section "Feature 1" |
| Real answers for Phase 3 | The section "Phase 3 (0:45 to 0:56): real answers in this codebase" | The section "Improve this app over time" talking points (last 10-15 minutes) | The section "How would you improve this over time" (last 10-15 minutes) |

Only the webapp-v1 key has a "Round facts" section. Where a key has no expected answer for a question you
mean to ask, read the shipped code for it after the reset in Setup and before the clock starts, and write
the answer down for yourself. For the webapp-v2 form question that is `post_review` in `app/views.py` and
`add_review` in `app/services/reviews.py`.

## Setup (before the clock)

1. Reset and check the repo. From `engines/live-codebase/webapp-vN`: `./run.sh reset`, then `./run.sh test`
   (all green: 20 passed for v1 and v3, 23 passed for v2), then `./run.sh serve` in a second terminal so the
   app is browsable. Ports: v1 is http://127.0.0.1:5050, v2 and v3 are http://127.0.0.1:5001. On Windows the
   repo README lists the same steps by hand. webapp-v1 needs Python 3.11 or newer, webapp-v2 needs 3.10 to 3.14, webapp-v3 needs 3.10 or newer.
2. The candidate has the repo, its README, `DOCS-OFFLINE.md` and the running app. They do NOT have
   `TICKET.md` until Phase 2. Never copy the ticket into the repo folder.
3. Agree on how time is kept. You cannot see a clock, so ask the candidate to start a 60-minute timer and to
   tell you the elapsed time whenever you ask, and ask for it at each phase boundary below.
4. Ask which mode they want: **guided** (coaching allowed mid-round; this doubles as the lesson on that ORM),
   **timed** (hints only from the ladder) or **full-dress**.

## Opening (0:00-0:02)

"This hour is about how you work inside an existing app. It's a small Flask app with a database, and it's
running locally. Take ten minutes to look around and tell me how it's put together, then I'll give you a
ticket. Docs and searching are fine, AI tools aren't for this one. Ask me anything as you go."

## Phase 1 (0:02-0:12): explore aloud

Let them explore. You only see what they tell you, so ask them to say which file they have open and what
they think it does. At about 0:08 ask ONE flow question, chosen from:
- webapp-v1 and webapp-v2: "Walk me through what happens when I submit the form on [page]: from the browser
  to the database and back." For v1, [page] is the tool page. For v2 it is the book page; its review form
  is the only form in that app.
- webapp-v3, which has no form: "Walk me through what happens when I POST a new venue to /api/venues: from
  the request to the database and back."
- "Where would a new route go, and what else would you touch to add one?"
- "What's the ORM here, and how does it map a row to an object?"

Score the answer on whether they can trace request -> route -> model -> template or JSON without reading
line by line. The expected answer is where the table under "Who plays what" says it is for that key, or in
the notes you wrote before the clock.

## Phase 2 (0:12-0:45): the ticket

Paste `keys/webapp-vN/TICKET.md` into the chat, complete and word for word. "Start with feature 1. Talk me
through your plan before you type." Expected: a 30-second plan (which file, which model, what the response
looks like), then incremental work: route stub -> query -> response -> try it in the browser or with curl ->
test. Answer clarifying questions in character as the person who wrote the ticket, using the key to stay
consistent. Interject only for questions, a silence over about a minute, or the hint ladder after 5 or more
stuck minutes.

**Hint ladder:**
1. "What does the existing [similar route] do? Could you start from that shape?"
2. "What query would you write in plain SQL? Now find the ORM call for it in the docs."
3. "Which page of the docs are you on? Try searching for [term]."
4. Name the ORM call.
5. Show the two-line version.

**Probes during Phase 2:**
- When a query is written: "How many queries does that run per request?"
- When input is read: "What happens if that parameter is missing or negative?"
- When a feature works: "How would you test it?" (They should at least describe a test; writing one is a
  bonus.)
- If they finish feature 1 fast: move to 2, then 3. Finishing all three is not expected.

## Phase 3 (0:45-0:56): improving the app over time

Stop coding at 0:45 regardless. Ask three of these, in this order of value:
1. "If this app had 10x the traffic tomorrow, what breaks first, and what would you change?"
2. "Which query here is the most expensive, and what index would you add?"
3. "Where is there an N+1, and how would you fix it in this ORM?"
4. "What would you cache, and what's the invalidation story?"
5. "What would you change for the person using the [page] every day?" (usability) [page] is the tool page
   for v1, the book list for v2 and the event page for v3.
6. The failure question. Only webapp-v3 sends email, so the wording depends on the round:
   - webapp-v3: "If the email send fails halfway through the list, what happens, and what should?"
   - webapp-v1: "Two desks lend the same tool in the same second. What happens, and what should?"
   - webapp-v2: "Two customers order the last copy of a book in the same second. What happens, and what
     should?"

Score reasoning, not vocabulary. A good answer names a specific place in this codebase. The real ones are
in the key's Phase 3 section, named in the table under "Who plays what". For question 6 they are under
"Scalability" in that section in all three keys, and for webapp-v3 also in the section "Feature 3".

## Phase 4 (0:56-1:00): their questions

Two prepared questions. Answer briefly and in character.

## After the clock

1. Ask them to run the suite and paste the summary line, and to show what they changed.
2. Now, and only now, you may discuss the key openly: compare their work with the reference notes in
   `ANSWERS.md`. You may read their code at this point.
3. Fill `keys/interviewer/DEBRIEF-TEMPLATE.md` honestly (see Scoring, and the numbers line at the end of
   this script). Put the mode they chose in the title. Save the filled copy as
   `my/debriefs/<yyyy-mm-dd>-webapp-vN.md` at the kit root. Do not soften scores; if they push back,
   explain the evidence for the number.
4. Reset the repo for next time (`./run.sh reset`). Reset wipes their edits, so offer to copy their work
   aside first if they want to keep it.

## Scoring

Each line 1 to 4 (4 = would hire on this line alone, 1 = concern).

| Line | What 4 looks like |
|---|---|
| Explored before building | Could describe structure and request flow by 0:12 |
| Planned before typing | Stated file, model, response shape for each feature first |
| Worked in small verified steps | Route -> query -> response -> try it, in that order, every feature |
| Read docs effectively | Found the ORM call within a few minutes; no 10-minute doc rabbit holes |
| Correctness | Feature 1 works end to end; validation on inputs; sensible status codes |
| Efficiency/scalability answers | Named a real N+1 or index in THIS app; invalidation story coherent |
| Usability answers | Named a concrete UI/UX change with a reason |
| Thinking aloud | Continuous narration; trade-offs said out loud |
| Collaboration | Asked questions; used hints without stalling |
| Questions for the interviewer | Two prepared, specific |

## Numbers line for the debrief

The debrief's NUMBERS section takes one line. For this round it is the template's web-app line; delete the
template's other lines. What each figure counts:

- Features done: features that work end to end at 0:45, out of the three in the ticket.
- Minutes to first working route: the elapsed time the candidate gave you when a new route first returned
  the right response.
- Hints used: how many times you used the hint ladder, and the highest rung you reached.
- Docs pages opened: the ones the candidate told you about. You cannot see the others.

The line, word for word:

```
Web app (no AI): features done __/3 · minutes to first working route __ · hints used __ (highest rung __) · docs pages opened __
```
