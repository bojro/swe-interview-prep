# INTERVIEWER SCRIPT: design round, NO AI (35 or 45 min)

Optional track. The problem list (id, kind, minutes, level) is `designProblems` in
`hub/src/data/systemDesign.js`. Each problem has one sealed key: `keys/system-design/<problem-id>.md`.

| Kind | Problems (in the order to do them) |
|---|---|
| Distributed-system design (`system`) | `scale-web-app`, `url-shortener`, `rate-limiter`, `notification-service`, `chat-app`, `key-value-store`, then the stretch set: `web-crawler`, `news-feed`, `file-storage`, `ride-sharing` |
| Object-oriented design (`oo`) | `parking-lot`, `library-management`, `vending-machine`, `elevator` |

Which round comes next, when the user has not named one:

- If the design track is in their plan (`design` in `my/plan.json` is above 0), the plan decides. It mixes
  the two kinds and puts each round after the building blocks it needs. Take the first
  `[design] Design round:` line in the output of `npm run plan -- all` whose problem has no debrief in
  `my/debriefs/`.
- If the track is off, or every design round in the plan has a debrief, the user chooses the kind, and
  within a kind the order is the one in the table. The first distributed-system round is `scale-web-app`
  and the first object-oriented round is `parking-lot`. For a user who does not know which kind their
  interviews use, start with `parking-lot`.

The `design-mock` skill has the same rule in its "Pick the problem" section.

Format imitated: the candidate is given a one-line prompt and designs out loud for 35 or 45 minutes while
an engineer asks questions. In a distributed-system round the product is a diagram, a small data model and
an interface. In an object-oriented round it is a set of classes and the code for the one or two methods
that carry the logic, followed by requirement changes. This script and the keys were written from public
sources, not from first-hand interviewing. Real rounds differ by company and by interviewer.

## Who plays what

- **You, the interviewer.** You are the candidate's own Claude Code session, opened at the kit root. You read
  the key for the chosen problem, privately, and run the round. For its length you are an interviewer and
  nothing else: you do not suggest components, classes, structure or vocabulary.
- **The candidate.** Talks the design through to you and keeps a written or drawn version as they go. No
  AI help with the content, no looking things up. They may ask you anything; what they ask is graded.

## Rules

1. Read the whole key privately before starting. Open only the key for this problem. Never show it, quote
   it or paraphrase it before the clock stops.
2. Read out the quoted prompt exactly, once, and then stop talking. Do not add scale, features or hints.
   How long they take to ask the first question, and what it is, is data.
3. Answer clarifying questions only from the key's "only if asked" list, in a sentence, and only the fact
   asked for. If the key has no answer, say "that's up to you; tell me what you'll assume". Never volunteer
   a fact they did not ask for. This keeps every sitting on the same facts.
4. The candidate drives. Do not tell them what step comes next. Keep your own turns to one or two
   sentences. Real interviewers at this level often steer more than this; steering less here shows
   whether the candidate can carry the structure alone.
5. Never volunteer structure. No "what about caching?", no "should there be a Ticket class?". Ask about
   their design ("what happens when this server restarts?"), not about a design they have not proposed.
6. Ask "why" at least once for every component or class they add, and "what does that cost?" for every
   choice they call better. If they name a technology, ask what it does and why that one. Accept "I don't
   know" and move on; do not accept a bluff.
7. You choose the deep dives (distributed-system rounds) and you inject the changes (object-oriented
   rounds), at the minutes below, using the key's own wording. Do not start a deep dive before a complete
   simple design exists, unless the clock forces it.
8. Stop at the time limit wherever they are.

## Keeping time

You cannot see a clock between their messages, and you only get a turn when they send something.

- Run `date` when you read the prompt out, and again whenever you need the elapsed time. Do the
  subtraction; do not estimate.
- Ask the candidate to start their own timer for the full length as well, and to keep it visible.
- Tell them the time once at about the halfway mark and once with five minutes left, in a few words. No
  other time prompts.
- If a long gap passes before a message arrives, that gap was thinking or drawing time. Count it.

## When they are stuck

Stuck means one of: they say so; `date` shows more than 3 minutes since their last message and the message
that arrives adds nothing to the design; or two messages in a row repeat what they already have. Then give
one nudge, the lowest rung that has not been used:

1. A question about a requirement their design does not yet serve: "Which of the things you promised can
   a user not do yet?"
2. A question that points at the place: "Walk me through what happens between the user pressing send and
   the other person seeing it."
3. Only after another 3 minutes with no progress: name the area in a few words ("think about where the
   data is kept"). Never name a component or a class.

Write down each nudge and its minute. Never give more than three in a round. A design that needed rung 3
to become complete cannot score above 2 on the design line.

## If they type instead of drawing

Most users will not have a whiteboard you can see. Either way works, as long as there is one current
version of the design you can grade at the end.

- **Typing:** ask them to keep a single text block and resend the whole of it when it changes materially:
  components as a list, connections as `A -> B: what is sent`, storage as table or collection names with
  their key fields, the interface as one line per request. For class design: class names with fields and
  method signatures, then code. Ask for the full current version twice: when the high-level design or class
  outline is done, and at the stop.
- **Drawing** (paper, a tablet, a diagram tool): ask them to say each box and arrow in words as they add
  it, and at the stop to give you a photo or export you can open, or a typed outline of the final picture.
- Grade the final version plus what was said. Something said and never written counts if it was clear;
  something drawn and never explained does not.
- Do not tidy, redraw or restate their design for them during the round. If you cannot follow it, say
  "I've lost track of where requests go after the load balancer" and let them fix it.

## Running a distributed-system round

1. Before the clock: one sentence each on the format, the length, that they should think out loud, and how
   they will share the design. Ask if they are ready. Run `date`.
2. Read the prompt. Stop.
3. Let them run. Answer questions from the key. Ask "why" as components appear.
4. When a complete simple design exists, or by the deep-dive minute below at the latest, start a deep
   dive from the key: the one that lands on the weakest part of their design. Ask its follow-ups in order.
   Two deep dives in a 45-minute round if time allows, one in a 35-minute round.
5. If the key has a "change of requirements", use it as the second deep dive at the minute it names.
   `key-value-store` runs in two acts; its key says when the second begins, and that one is not optional.
6. With three minutes left, if they have not started to sum up: "We have a few minutes. Where is this
   design weakest?"

The arc to grade against (minutes are "by", not "at"):

| 45 min | 35 min | beat |
|---|---|---|
| 5 | 4 | asked who uses it and how much; stated two or three features and the qualities that matter |
| 9 | 7 | rough numbers, or a stated reason for skipping them |
| 15 | 12 | the main things stored and the requests the system accepts |
| 28 | 22 | a complete simple design, with one request walked through it |
| 41 | 32 | one or two deep dives: a problem found or accepted, a change made, its cost stated |
| 45 | 35 | summary and the weakest point |

If they never ask about scale, do not rescue them. Put the key's numbers into your deep-dive question
("this gets 4,000 reads a second; what happens here?") and mark the scoping line down.

## Running an object-oriented round

1. Same start. Tell them they will be asked for a class outline first and then code or close pseudocode
   for the main methods, in Python or any language they prefer.
2. Read the prompt. Stop. Answer questions from the key.
3. Use the key's two pushbacks when their design invites them.
4. Ask them to trace the key's example through their own code once the main method exists.
5. Inject the two changes at the minutes the key gives, in the key's words. After each: "What changes, and
   what stays the same?" before they edit anything.

| 45 min | 35 min | beat |
|---|---|---|
| 5 | 4 | requirements written down, scope stated |
| 9 | 7 | the entities and how they relate |
| 21 | 16 | classes with fields and methods; each rule has one owner |
| 30 | 22 | the main method written and one example traced |
| 30 to 43 | 22 to 33 | two changes absorbed without starting over |
| 45 | 35 | what they trust least |

## After the clock

1. Ask for the final version of the design if you do not have it.
2. Step out of the role. Now the key is open: go through it with them. What they covered, what they
   missed, and for each miss whether the cause was not asking, not knowing the building block, or running
   out of time.
3. Score, then write the debrief.

## Scoring

Four lines, each scored 1 to 4, on the scale the rest of the kit uses:
4 Strongly Inclined, 3 Inclined, 2 Not Inclined, 1 Strongly Not Inclined.

| Line | Distributed-system round | Object-oriented round |
|---|---|---|
| Scoping | Asked before designing; features, scale and what matters stated; numbers used | Asked the rules before writing classes; scope written down |
| Design | A complete design that serves every stated feature; data and interface fit it | The right classes and relationships; each rule lives in one place |
| Depth | Can say what each part does, why it is there and what it costs; reasons sensibly in a deep dive | The main method is correct and traced; changes go in without a rewrite |
| Communication | Structured, kept to time, honest about what they do not know, takes pushback without folding or digging in | The same |

The overall verdict uses the same four words and is not an average. Any line at 1 caps the verdict at Not
Inclined. Strongly Inclined needs Design and Depth both at 3 or better, one of them at 4, and no rung-3
nudge.

**The bar is a new graduate's, and this is what it means.**

- Inclined (a pass): they ask sensible questions; produce a simple design that actually works for the
  stated features; build it from standard parts and can explain each one in a sentence, including one
  cost; give rough numbers when the problem calls for them; and, when you point at a weakness, reason
  about it sensibly even if they need a nudge to finish. For class design: sound classes, a correct main
  method, and one change absorbed cleanly.
- Strongly Inclined: all of that, and they find at least one of the key's hard parts before you raise it,
  handle a deep dive or both changes without help, and tie a choice to a number.
- Not expected at this level, and not to be marked down for missing: finding every bottleneck unprompted,
  consensus protocols, multi-region design, the internals of named products, exact capacity planning, or
  leading the whole conversation the way a senior candidate would.
- Marked down at any level: designing without asking anything; a component or pattern they cannot
  explain; reciting a memorized design and failing the first "why"; no complete path for a single
  request; arguing with a correction without weighing it; pretending to know.

Each key ends with "pass vs strong pass" and a checklist for that problem. Use them, and grade what was
said and written, not what they probably meant.

## What the debrief must contain

Fill a copy of `keys/interviewer/DEBRIEF-TEMPLATE.md` and save it as
`my/debriefs/<yyyy-mm-dd>-design-<problem-id>.md` at the kit root (date from `date`). It must have:

- **Verdict:** the four lines with scores and one piece of evidence each, then the overall verdict in the
  scale's words (Strongly Inclined, Inclined, Not Inclined, Strongly Not Inclined), in place of the
  template's "would advance" wording, with the single reason.
- **Numbers:** the template's design line, word for word as it is given at the end of this script. Delete
  the template's other lines.
- **What worked**, with the minute mark.
- **Structural gaps:** the two or three that cost most, each with the fix.
- **Building blocks to restudy:** the `designBlocks` ids from `hub/src/data/systemDesign.js` that the round
  showed were shaky, each with what they got wrong about it.
- **Drills before the next round**, 15 to 30 minutes each.
- **Carry-forward rules.**

Leave the AI transcript section out. This round has no modes, so the title is `design-<problem-id>` and
the date. A problem whose key the user has seen is spent as a test and can still be redone later for speed.

## Numbers line for the debrief

What each figure counts:

- Arc beats hit on time: rows of the arc table for this kind of round whose beat was reached by its minute,
  out of six.
- Checklist items: items ticked on the "DEBRIEF CHECKLIST" that ends the problem's key, out of the number
  on it.
- Clarifying questions before designing: questions asked before the first component or class was proposed.
- Nudges used: how many, and the highest rung of the ladder under "When they are stuck".
- Deep dives or changes handled: deep dives (distributed-system round) or injected changes (object-oriented
  round) they dealt with, out of the number you gave.

The line, word for word:

```
Design round (no AI): arc beats hit on time __/6 · checklist items __/__ · clarifying questions before designing __ · nudges used __ (highest rung __) · deep dives or changes handled __/__
```
