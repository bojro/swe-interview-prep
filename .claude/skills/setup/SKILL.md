---
name: setup
description: First-run setup of SWE Interview Prep. Checks the machine, starts the site, works out who the user is from what Claude already knows, asks which optional tracks to switch on, shows what each finish date costs in hours a day and asks when they want to finish, writes my/plan.json and my/me.md, then offers the background intake. Use when they say "set me up", on a first session, or whenever my/plan.json has no start date.
---

# Setup

Goal: by the end the user has the site open on a plan sized to the time they chose, and
they know the three rules. Plan on ten to fifteen minutes for the setup itself. The background
intake at the end is another thirty to forty-five and they may put it off. Do it in this order.

## 1. Check the machine

Run `node scripts/check.mjs` from the kit root. It reports the operating system and
whether Node, npm, Python and git are present and new enough.

- Versions: Node 20.9 or newer. Python 3.12 or 3.13 runs every drill, so install one of
  those if the user is choosing; older or newer versions run most of the kit but not all of it
  (the exact ranges are in `engines/README.md`).
- Missing or too old: install it with them, one tool at a time, using the normal installer
  for their system (on a Mac, Homebrew or the official installers from nodejs.org and
  python.org; on Windows, the official installers or `winget`). Explain in one sentence
  what each tool is for. Rerun the check after each install.
- Python newer than 3.13: carry on. Say which round is affected (the check prints a
  note, and the ranges are in `engines/README.md`), and install 3.13 beside it only if
  that round is put in the plan.
- On Windows the drills' `run.sh` scripts do not run in PowerShell. Each drill's README
  lists the plain commands, and `engines/manifest.json` has them under `windows`; use
  those. The Windows commands were written but not tested on a Windows machine, so if one
  fails, fix it for them and note the fix in `my/log.md`. Note their system in `my/plan.json` under `notes`.

## 2. Start everything

Run `npm start` from the kit root, in the background. The first run installs
dependencies and can take a few minutes. It starts two local sites:

- the hub at http://localhost:5173 (if another program already has that port, `npm start`
  says so and uses the next free one)
- the ICA engine at http://localhost:3000 (if another program already has that port,
  `npm start` says so and uses the next free one; the link on the ICA page follows)

`npm start` opens the hub in the user's browser itself when it has finished starting.
Confirm both sites respond at the addresses it printed, and give the user the hub's
address in case no tab opened. Tell them the one command they need from now on:
`npm start` in this folder, or "start the site" said to you.

## 3. Start from what you already know

Do not interview the user for things you can already tell. Before asking anything,
collect what you know about them:

- what is already in your context about this person: your memory of earlier sessions
  and their own Claude instructions, if they have any (their name, how they like to be
  addressed, where they study or work, what they have built, how they like you to work)
- `git config user.name` for a name, if memory has none
- the operating system and tool versions, from the check in step 1
- today's date, from `date`

Use only what is already in front of you. Do not go looking through their files for
more. Then say what you are assuming in one short message and carry on, for example:
"I'll call you Sam. You're a third-year CS student who has done some LeetCode in Python
and uses a terminal daily. I'll start the plan tomorrow. Tell me if any of that is
wrong." A guess that turns out wrong costs one correction; a question they have
answered a dozen times before costs their patience.

Defaults when you know nothing and it is not worth a question:

- name: none; say "you"
- how to refer to them: "they"
- problem list: Core 81
- Python, a terminal and git: assume some of each; the tools primer is in the plan
  and covers the gaps
- how they want to be coached: nothing special

**The tools primer.** It is 40 to 80 minutes on the terminal, virtual environments,
pytest, reading a small web app and git, and it sits in the plan ahead of the first
codebase round. Leave it out only when you already know, from what you collected
above, that this person works comfortably with a terminal, virtual environments and
pytest. All three must be known. A guess does not count, and you do not ask a question to
find out. When it is known, put `"ai:primer"` in `skip` in `my/plan.json` in step 4,
and say it in the message of assumptions: "You already use a terminal, virtual
environments and pytest, so I will leave the tools primer out of your plan. Say so if
you want it in." Record it in `my/me.md` in step 5. In every other case leave `skip` as
it is, and the primer stays in the plan.

## 3b. The optional tracks

Two switches. Ask them side by side, and say two things with them: each answer turns a
track on or off in their plan, and either can be changed later just by telling you.

1. **Design track: on or off?** Class design and system design rounds, with you as the
   interviewer. Most intern and new-graduate loops have no design round. On adds about
   14 to 18 hours. Off leaves it on its page, out of the plan.
2. **Systems track: on or off?** For anyone interested in trading firms and quant shops,
   or in low-level and infrastructure roles. Those interviews add operating-system,
   concurrency and networking fundamentals. On adds about 12 to 16 hours. If it is on,
   one more switch: **C++ part: on or off?** About 8 to 10 hours more, for places that
   interview in C++ or ask about it.

If they are unsure, the answer is off. Set `design` (7 for on, 0 for off), `systems`
and `cpp` (true or false) in `my/plan.json`. `cpp` is true only when `systems` is true:
the C++ part belongs to the systems track, so when systems is off write `cpp` as false
and do not ask about it.

One more question, because it sets the time estimates: about how many LeetCode-style
problems have they solved? That is `pace`: under 20 problems, 1; 20 to 100, 0.8; over
100, 0.6. It is corrected from their real times after ten problems. Skip the question
if you already know.

Everything else starts at the standard plan: the Core 81 problem list, three ICA
problems, five codebase rounds, a story for each of the seven most-asked Leadership
Principles, the openers and the 34 most-asked behavioral questions. Do not ask about
each of those. If they ask for less behavioral work, set `stories` in `my/plan.json` to
5 or 3 and say which stories that leaves out; do not raise it otherwise. Say what the standard
plan is in one line and that any part of it can be made bigger or smaller later.

## 4. When to finish, and the plan

Do not ask for days off, hours a day or companies, and do not ask "how long" cold. Show
them what the choices cost first, then ask.

Answer every "what would that cost" in this step with `--set`. It runs the plan with a
setting changed and writes nothing to `my/plan.json`:
`npm run plan -- options --set design=0 --set rounds=3`. Add one `--set key=value` for
each setting you want to try. A what-if `summary` needs both dates while none are
saved: `npm run plan -- summary --set start=2026-12-24 --set end=2027-02-03`. Do not
edit the file to try something out; write to it only what the user has chosen.

1. Write the track switches and `pace` they chose in step 3b to `my/plan.json`, with
   `"ai:primer"` in `skip` if step 3 said to leave the tools primer out, and run
   `npm run plan -- options`. It prints the total hours for the plan as set, and a
   table of finish dates from two to twelve weeks out with the hours a day each one
   takes.
2. Show them the whole table, as a table: finish date, how many weeks that is, hours a
   day. Put the total hours above it. Then ask: **when do you want to finish by?**
3. They can pick a row or name any date. For a date that is not in the table, run
   `npm run plan -- options YYYY-MM-DD` and read them the row for it. If the command
   says the date is before the start, or is not a date, there is no row: ask again.
4. If the date they want means more than about four hours a day, say so once and offer
   the two ways out with numbers: a later date, or a lighter plan. Lighter means
   switching an optional track off, or lowering `ica` or `rounds`. Get the numbers for
   each alternative with `--set`, for example
   `npm run plan -- options 2027-01-20 --set systems=false --set ica=2`.
5. Keep offering alternatives until they pick one. It is their call. Do not pick for
   them and do not argue with a choice that looks ambitious.

When they settle, write their choice to `my/plan.json`:

- `start` is tomorrow, or today if they want to begin now. `end` is the date they
  chose. If they took a lighter plan in point 4, write those settings too.
- `restDays` stays empty unless they name a day off.
- `hoursPerDay` stays `null`. Write a number there only when the user states a daily
  limit themselves ("no more than three hours a day"). It holds their limit and
  nothing else: never the plan's average, rounded or not.
- Run `npm run plan -- summary` and tell them the average and the heaviest day.
- If the range they chose includes a widely observed public holiday (where they live,
  if you know that; December 25 and January 1 are examples), add one sentence that
  names the dates and says they can be taken off: "That includes Dec 25 and Jan 1;
  tell me if you want either one off." It is a statement, so do not wait for an answer
  and do not ask again. If they do ask for a day off, add it to `restDays` and run the
  summary again, because the other days get longer.

Tell them the plan bends afterwards: a day off, a new deadline, more or less time. They
say so and you re-flow it (`reflow-plan`). If they mention on their own that a company
has an assessment or an interview on a date, note it in `targets` and use `due` (see
`my/README.md`) so the matching practice lands before it. Do not go asking for it.

By the end of this step `my/plan.json` (schema in `my/README.md`) holds `name` if you
know it, the dates, `pace`, the track switches, `skip` with `"ai:primer"` in it if the
primer was left out, and anything worth remembering in `notes` (the operating system,
what you assumed). `hoursPerDay` is there only if they gave a daily limit themselves.

## 5. Write `my/me.md`

This file is what makes the kit theirs. Every later session reads it first. Write it
from what you already knew and what they just told you, in plain sentences:

```markdown
# Me

- **Name:** what to call them, and how to refer to them
- **Preparing for:** the kind of role, and anything they have said about where
- **Timeline:** how long they chose, and the hours a day that comes to
- **Where I am starting from:** LeetCode, Python, the terminal and git
- **What is in my plan:** the problem list, how many ICA problems and codebase rounds,
  each optional track as on or off (design, systems, C++), and, if you left the tools
  primer out, that it is out and why
- **How I want to be coached:** anything you know about how they like to work with you

Last updated: YYYY-MM-DD
```

Mark each line you assumed and did not ask with "(assumed)", so they can see what to
correct. Do not ask a separate question to fill a line. Show them the file once and
move on.

Update it whenever any of it changes: a new target, a setting changed in
`my/plan.json`, a preference they mention in passing. Change the date when you do.

## 6. The user's background

The `intake` skill learns their background: their resume, their GitHub, anything they already
keep about themselves, then a short quiz. It writes `my/profile.md`, which the Leadership
Principle sessions start from.

It is their choice when. Say what it is and that it takes thirty to forty-five minutes,
then ask: now, later, or not at all.

- **Now:** run the skill.
- **Later:** fine. Offer the five-minute version once (their resume, a list of what
  they have worked on, and two questions about each of the three most recent). If they
  take it, run the short intake in the `intake` skill. If they pass on that too, tell
  them to say "run my intake" whenever they want it, and write `intake: later` in
  `my/log.md`. Do not press.
- **Not at all:** fine. Write `intake: declined` in `my/log.md` and do not raise it again
  unless they do. Everything in the kit still works; the story sessions then start by
  asking them what they have worked on instead of reading it from a profile.

## 7. Hand over

- Have the user reload the hub and look at the Plan page: the hours table, then the
  day that is open. That is today's day if the plan starts today, and Day 1, which is
  open, when the plan starts tomorrow.
- Read the three rules from `guides/how-to-practice.md` (the Plan page shows the same
  three, but you cannot see the page). Say them to the user once and make sure they
  agree to them, especially AI off for LeetCode and ICA.
- Tell them what the sessions with you are: solution review after each problem, the
  codebase rounds, the openers session, and one story session for each Leadership
  Principle in the first week, where they tell the story and then say it aloud against
  the clock. Behavioral mocks are there when they ask for one.
- Append the first line to `my/log.md`: date, "setup done", their dates and the average
  hours a day from the summary.

Stop there. Do not start a problem or a lesson unless they ask.
