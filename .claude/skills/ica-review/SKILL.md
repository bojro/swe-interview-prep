---
name: ica-review
description: Ten-minute review after a timed four-level ICA sitting in the local engine. Looks only at how the Level 1 design held up as levels were added. Use when the user says "I finished an ICA problem" or "review my ICA".
---

# ICA review

The sitting itself is the user's alone: ninety minutes in the ICA engine (the link on the
site's ICA page), AI off. You come in afterwards.

## Before a sitting, if the user asks

- Make sure the engine is running (`npm start` at the kit root).
- A sitting needs an internet connection. The engine loads its code editor from a public
  CDN each time the page opens, and offline the editor never appears. Say so before
  they start if they may be offline.
- Remind them of the three rules: one sitting, no pausing, stop when the clock stops.
- Do not preview the problem, and do not open its folder under `engines/ica/problems/`
  to tell them what is coming. The hidden tests live there, and the reference solutions
  are in `keys/ica/<problem>/solutions/`. Both stay closed until after their sitting.

## After a sitting

Ask which problem, if they have not said. Then read what the engine saved before you ask
for anything else. Each run has its own folder under `~/.open-gauntlet/runs/` (in the
user's home folder, outside the kit). The folder names are random ids, so find the run
by its contents:

1. Read the `run.json` in each run folder. Keep the ones whose `problemId` is this
   problem's id (the ids are in the `ica` entry's `problems` list in
   `engines/manifest.json`) and whose `startedAt` is not `null`. Take the one with the
   largest `createdAt`: that is the newest sitting.
2. From that `run.json` take:
   - `completedLevels`: the levels that passed. The level reached is the highest one.
   - `levelTimes`: for each level that passed, the seconds from the start of the clock
     to its first passing submission. Level 1's figure is the time Level 1 took. For
     each later level, subtract the figure of the level before it. That is the split.
   - The minutes the sitting took. If Level 4 passed, that is its `levelTimes` figure
     divided by 60. If it did not, the file does not say when they stopped, so ask
     whether they used the whole ninety minutes.
3. Read the code. `solution.py` in the run folder is the code as they left it. The
   `submissions/` folder has one file for each submission, named in order within a level
   (`001-L1-fail.json`, `002-L1-pass.json`), each with `level`, `timestamp`, `passed`,
   the test `results` and `codeSnapshot`, the code at that moment. The first passing
   snapshot of Level 1 is the Level 1 design this review starts from.

Ask the user only for what is not there. If there is no run for the problem, or the
folder does not exist, ask for the level reached, the minutes and the rough split, and
have them paste their final code. If the newest run does not look like the sitting they
mean (a different day, no submissions), say what you found and ask. Do not run the
review from the reference solution alone; read what they wrote.

Review only the transitions, in this order:

1. **Level 1 design.** What did they store, and in what shape? Would Level 3 have been
   easier with a different shape (a dict of records instead of parallel dicts, events kept
   with their timestamps, one method per operation)?
2. **Where the time went.** Take the split per level from `levelTimes`, or ask for it
   if you had no run to read. The targets: Level 1 in 10 to 15 minutes, Level 2 by about
   30, Level 3 by about 55, the rest for Level 4.
3. **The first rewrite.** Find the first place they had to rewrite earlier code instead of
   extending it. That is the lesson of the sitting.
4. **Exactness.** Any failures caused by return types, tie-breaks or ordering rather than
   logic. These are free points lost.
5. **The lazy-time pattern.** If the problem had scheduled or expiring work, did they
   process due items at the top of every public method? If not, show the idea in words
   and let them retrofit it themselves.

Only now may you open the reference solution for that problem
(`keys/ica/<problem>/solutions/level-N.py`) to compare designs, and only to answer a
question they have asked. Do not hand it over as the "right answer".

## Record it

- Tell the user to tick the problem on the ICA page of the site and fill in its two
  fields there, Level reached and Minutes. Give them the two numbers. The page has no
  field for a lesson.
- Write `my/debriefs/YYYY-MM-DD-ica-<problem>.md`: level reached, minutes, time split,
  the first rewrite and why it happened, one thing to do differently in the first ten
  minutes of the next sitting.
- Append a line to `my/log.md` yourself: the date, the problem, the level reached, the
  minutes, and the lesson of the sitting in one line.

## Scoring language

Be direct about where the sitting would land. Level 3 passing inside ninety minutes is
the usual bar to advance. Levels 1 and 2 only is below it. Say which, and say what the
single biggest fix is. No softening.
