---
name: reflow-plan
description: Adjusts the daily plan when the user is behind, their dates or hours change, or the load is too heavy, by editing my/plan.json so the generator re-flows everything. Use when they say "I'm behind", "my dates changed", "this is too much", or ask to add or remove something from the plan.
---

# Re-flow the plan

The plan is not a stored list. It is rebuilt from `my/plan.json` every time, and check
marks stay attached to the items, not the dates. So a re-flow is an edit to that one
file. Never hand-write a schedule somewhere else.

## What a change would cost

Answer every "what would that cost" with `--set`. It runs the plan with a setting
changed and writes nothing to `my/plan.json`:

```
npm run plan -- summary --set end=2027-02-10 --set rounds=3
npm run plan -- options --set design=0 --set systems=false
npm run plan -- options 2027-02-10 --set list=neetcode150
npm run plan -- summary --set due.behaviorals=2027-01-05
```

- Add one `--set key=value` for each setting. It works with `summary`, `options`, `all`
  and a single date. The output starts with a line that says it is a what-if and has
  not been saved.
- A value is read as JSON when it parses (a number, `true`, `false`, a list) and as
  text otherwise. Put a list in single quotes so the shell passes it whole (in Windows
  PowerShell, double the inner quotes instead: `--set 'skip=[""lp:trust""]'`; if that
  fails, check a list value by reading `npm run plan -- all` after the change is saved):
  `--set 'restDays=["2027-01-01","2027-01-02"]'`. A list given this way replaces the
  one in the file, so include what is already there.
- One part of `due` is set as `due.<part>`; the other parts keep what the file has.

Do not edit `my/plan.json` to try something out. Each edit reloads the site in the
user's browser, and a slip in putting it back leaves their plan in a state they did
not choose. Write to the file once, when they have chosen, then run
`npm run plan -- summary` and check that it gives the numbers you quoted.

## Switching a track, or changing how long

- **Fewer stories.** Lower `stories` in `my/plan.json` to 5 or 3. Stories already told
  are kept.
- **A track on or off.** Set `design` (7 or 0), `systems` or `cpp` (true or false) in
  `my/plan.json`, and update the line in `my/me.md`. The C++ part belongs to the systems
  track. Switching `systems` off also sets `cpp` to false, in the same edit, and
  switching `cpp` on needs `systems` on: if it is off, say that the C++ part comes with
  the systems track and ask whether they want both. Nothing done so far is lost: check
  marks stay with their items. If they ask what it would cost before deciding, run
  the summary with `--set` first, with both settings when both change:
  `npm run plan -- summary --set systems=false --set cpp=false`.
- **A different length of time.** Run `npm run plan -- options` to see what each
  timeline costs in hours a day for the plan as it now stands, show them their choice
  and its neighbours, and move `end` when they pick.

After any of these, run `npm run plan -- summary` and say the new average and heaviest day.

`hoursPerDay` in `my/plan.json` holds a daily limit the user gave themselves, and
nothing else. If it is set, keep it, and say so when a change takes the average or the
heaviest day over it. If it is not set, leave it unset: do not fill it in from the
plan's average. Change it only when they give you a new limit.

## Find out what is true

1. Run `npm run plan -- summary` to see the current shape and hours.
2. Ask what has been done, or read the newest file in `my/backups/`. That folder does
   not exist until something has been ticked on the site; if it is not there, ask. A
   backup's `checks` map holds every ticked key: `lc:<id>` solved, `recap:<id>` section
   recaps, `ica:<id>`, `ai:<id>` rounds, `lp:<id>` stories for the Leadership
   Principles, `open:answers` the openers, `beh:<n>` behavioral sittings, and the design
   and systems keys.
3. Ask what changed: fewer hours, lost days, a new interview date, or just fatigue.

## Check the pace factor first

Every new LeetCode problem has a time range and a difficulty rating in
`hub/src/data/problems.js` (the calibration is explained in the comment there). They are
estimates for a typical first attempt. Once the user has done about ten problems, ask for their
real times, compare them with the middle of each range, and set `pace` in `my/plan.json`
to the ratio: 1.3 if they run 30 percent over, 0.8 if they are faster. Revisit it whenever
the plan keeps running over or under. A wrong pace factor makes every day look wrong, so
fix it before pulling any other lever.

## The levers, mildest first

1. **Hold fewer codebase rounds or ICA problems.** Lower `rounds` or `ica` in
   `my/plan.json`, keeping what matches the user's target companies; to drop one
   specific item, put its key (`ai:<id>`, `ica:<id>`) in `skip`. They stay on their
   pages for later. If they are on the NeetCode 150, moving `list` to `core81` is the
   same kind of lever: check marks carry over.
2. **Add days off that are still ahead** to `restDays`. Items flow to the remaining
   days. Do not use this for days already missed: the plan would put work back onto days
   that are gone. For those, use lever 4.
3. **Move the end date** later, if the calendar allows.
4. **Restart the plan from today** when days have been missed and the list of carried-over
   items is longer than a day's work. Set `start` to today. Set `lcStartAt` to the list
   position of their first unsolved problem: the `#` column on the LeetCode page, printed
   as `#13` by `npm run plan -- all`. It is not the number in the key (`lc:p16`). Solved
   problems are then not scheduled again. Put into `skip` every ticked key that is not
   an `lc:` key (section recaps, the "before your first" reads, the openers, design and systems
   blocks, quizzes, ICA sittings, rounds, stories, behavioral sittings). Leave one out
   and the plan schedules it again. `npm run plan -- all` prints every item with its
   key; a ticked key that is not in that output (`redo:`, `timed:`) is not a plan item
   and does not go in `skip`. What is left is re-spread over the remaining days. Before
   skipping a Story item they say is done, check that it has a story in
   `my/stories.json` or an entry in `my/owed.json`; if neither, leave it in.
5. **Accept a shorter list.** If the days left cannot hold the rest, say so with the
   numbers and let them choose what goes. The usual order to cut, last first: bit
   manipulation, math and geometry, intervals, then the hards.
   Cutting list problems means editing `hub/src/data/problems.js`, which is their call.

For each lever you are weighing, run `npm run plan -- summary` with the `--set` pairs
that lever would write, and give them the average and the heaviest day it produces.
For lever 4, with their own date, position and keys, that is:

```
npm run plan -- summary --set start=2026-12-28 --set lcStartAt=13 --set 'skip=["recap:arrays","open:answers","lp:trust"]'
```

When they have chosen, write it to `my/plan.json`, run `npm run plan -- summary` again
and tell them the new average and heaviest day in hours.

## New interview on the calendar

Add it to `targets` in `my/plan.json`, and set `due` for the matching part
(`"due": { "ica": "2027-01-08" }`; the parts are `ica`, `rounds`, `design`, `systems`
and `behaviorals`) so that part is spread over the study days before the date. The
LeetCode list has no `due` and does not move; `company-prep` step 4 says what to do
for a coding round, and what to do when the rounds are not known yet. Then check that
the practice for that company's rounds happens before it:

- online assessment with LeetCode-style questions: the extra timed sets at the bottom of
  the LeetCode page, at least two
- CodeSignal-style four-level assessment: the three planned ICA sittings done; if there
  is time, put more in with `add` (for example `"add": ["ica:job-queue"]`)
- behavioral: the seven Leadership Principles and the most-asked questions are done; offer a mock
- operating-system, networking or C++ questions: the systems track is on, and its
  blocks and quizzes are done
- AI-assisted or repo round: the tools primer and the matching round are done; the plan
  has one round of each format, and `add` puts in another of the same format

If not, tell the user which specific items to pull forward and do them out of order. The
check marks will follow.

## What not to do

- Do not lower the bar to make the numbers work (skipping reviews, AI on for LeetCode).
- Do not rewrite `hub/src/lib/plan.js` to fit one bad week.
- Do not decide for the user. Give the options with hours attached and one recommendation.

Append a line to `my/log.md` saying what was changed and why.
