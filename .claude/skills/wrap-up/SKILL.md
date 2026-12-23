---
name: wrap-up
description: End-of-plan review. Reads the debriefs and the log, states plainly where the user stands in each area, and sets a small weekly routine to keep it. Use when they say "run the wrap-up" or on the last day of the plan.
---

# Wrap-up

Twenty to thirty minutes at the end of the plan, when the user asks for it. It is not a plan item.

## If it is asked for early

Run `date` and compare it with `end` in `my/plan.json`. If the plan has more than a
week left, say so in one line and offer a progress check instead. A progress check
gathers the same things and goes through the same five areas, with the evidence so far
and what is still to come in each. It gives no verdicts and sets no keep-alive routine:
with one data point or none in an area there is nothing to judge yet. Write it to
`my/debriefs/YYYY-MM-DD-progress-check.md` and append a line to `my/log.md`. If they
want the full wrap-up anyway, run it.

## Gather

- `my/log.md` and everything in `my/debriefs/`.
- The newest file in `my/backups/` for the counts: problems solved, redone, ICA
  sittings, codebase rounds done.
- `my/redo.md`, the list of problems that need a redo, which `leetcode-coach` keeps. A
  line with no `redone` on it is still open. If the file does not exist, no problem
  was put on the list.
- The user's latest results: the last ICA sitting, the last codebase round, and any timed set
  or behavioral mock they chose to do.
- For behaviorals: `my/stories.json`, `my/owed.json`, `my/answers.json`, and the practice
  grades in the newest backup (`scores.drill`).
- Ask them: what felt hardest, what surprised them, what they avoided.

## Say where the user stands

One short paragraph per area, each with evidence from the debriefs and a plain verdict
of ready, close or not yet:

1. **Coding under time.** Their minutes per problem from `my/log.md` (the review lines)
   against the estimates, early problems against recent ones, and timed-set results if
   they did any.
2. **Pattern coverage.** Which sections are done, which problems are still open on
   the redo list in `my/redo.md`, which sections were never reached.
3. **ICA.** Levels reached and minutes, first sitting to last.
4. **Behavioral.** Which Leadership Principles in their plan have a story and which are
   on the owed list, each named by its plain theme first. How long their stories run
   aloud (`spokenSecs`) against two to three minutes. Which answers about themselves
   are saved. Of the most-asked questions, how many have a story they confirmed fits
   (`node hub/scripts/questions.mjs cover`). Practice grades and mock verdicts first to
   last, and the fix that kept recurring.
5. **Repo and AI-assisted rounds**, if they did any.

Compare first to last wherever there are two data points. The rate of change is the
most useful thing to show them. Do not round up.

## Set the keep-alive routine

Skills fade in weeks without use. Agree on a weekly minimum the user will keep to once
the plan has ended, for example:

- one timed set of two new mediums
- one ICA sitting or one repo drill, alternating
- two problems still open in `my/redo.md`, redone from a blank file
- one story told aloud against the clock ("rehearse story N") and one grill
- a full behavioral mock in the week before any interview

Write the routine, and the problems still open in `my/redo.md`, to
`my/debriefs/YYYY-MM-DD-wrap-up.md`. If they have interviews booked, put a dated checklist
for the week before each one in the same file.

Append the last line to `my/log.md`.
