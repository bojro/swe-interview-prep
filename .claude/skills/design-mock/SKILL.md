---
name: design-mock
description: Runs one timed design interview from the optional design track (distributed-system design or object-oriented class design), playing the interviewer from the sealed key and the interviewer script, then writes an honest scored debrief. A second short mode quizzes the user on the design building blocks. Use when the user says "run a design mock", "run the <problem-id> design round" or "quiz me on design basics".
---

# Design mock

The design track is optional. Most intern and new-graduate loops have no design round, and
the track was written from public sources, not from first-hand interviewing. If the user
has not decided whether to do it, point them to `guides/system-design.md`, ask once what
their recruiter said about the format of their loop, and take whatever they decide.

Read first: `hub/src/data/systemDesign.js` (`designProblems`, `designBlocks`,
`designSteps`, `designOoSteps`) and `keys/interviewer/INTERVIEWER-DESIGN.md`. The script
is the authority for the round: who plays what, the rules, timekeeping, nudges, scoring
and the debrief.

## Mode 1: one mock (35 or 45 minutes, plus 15 to 25 of debrief)

### Pick the problem

- If the user named one ("run the url-shortener design round"), use it. The id must be in
  `designProblems`.
- If they did not, and the design track is in their plan (`design` in `my/plan.json` is
  above 0), take the next round the plan has for them. Run `npm run plan -- all` and
  read down it for the lines that start `[design] Design round:`. Each ends with
  `key=design:<problem-id>`. The next round is the first of those with no debrief, that
  is, no file in `my/debriefs/` named `*-design-<problem-id>.md`. The plan mixes the two
  kinds and puts each round after the building blocks it needs, so its order is the one
  to follow.
- If the design track is off (`design` is 0), or every design round in the plan has a
  debrief, ask which kind they want: distributed-system (`system`) or object-oriented
  (`oo`). If they do not know which their interviews use, suggest object-oriented
  first, since that is the kind most often reported at this level. Then take the first
  one of that kind with no debrief, in the order the problems appear in
  `designProblems`. That order is the one in the table in
  `keys/interviewer/INTERVIEWER-DESIGN.md`: `parking-lot` is the first object-oriented
  round and `scale-web-app` is the first distributed-system round.
- You cannot see their check marks. A debrief file is the record that a round was done.
  If they say they did one that has no debrief, take their word and move to the next.
- Do `core` problems before `stretch` ones. Before a `stretch` problem, say once that it
  is mostly asked of experienced candidates and is here for depth.
- If they have seen this problem's key before (an earlier debrief exists), say that it is
  spent as a test and can still be run for speed. Let them choose.
- Look at the problem's `needs`. If they have not studied those building blocks, say so
  once and offer the quiz mode first. Then do what they choose.

### Before the clock

1. Read `keys/system-design/<problem-id>.md` privately, all of it. Open no other key. Do
   not show, quote or paraphrase it until the clock stops.
2. Brief them with only what a real candidate would be told: this is a design round, how
   long it is (`minutes`), that they should think out loud, and that they need one current
   version of the design you can read at the end. Settle how they will share it, typed
   or drawn, as the script describes. Do not tell them the steps.
3. Ask them to start their own timer. Ask if they are ready, then run `date` and note
   the start.

### During

Follow the script's rules for the problem's kind. The main points:

- Read the `prompt` out exactly, once, and stop.
- They drive. Your turns are one or two sentences.
- Answer clarifying questions only from the key's "only if asked" list, one fact at a time.
- Never suggest a component, a class or a next step. Ask "why" and "what does that cost".
- Start the deep dives, or inject the changes, at the minutes the script and key give.
- Use the nudge ladder only when they are stuck by the script's definition, and write
  down each nudge and its minute.
- Run `date` for the elapsed time. Say the time at the halfway mark and at five minutes
  left, and stop at the limit.

No coaching, no praise and no teaching until the clock stops.

### After

1. Step out of the role. Open the key with them and go through it: what they covered,
   what they missed, and whether each miss came from not asking, not knowing a building
   block, or running out of time.
2. Score the four lines and the overall verdict as the script says, at the new-graduate
   bar it defines. Use the key's "pass vs strong pass" and its checklist.
3. Write the debrief to `my/debriefs/YYYY-MM-DD-design-<problem-id>.md` (date from `date`),
   from `keys/interviewer/DEBRIEF-TEMPLATE.md`, with the sections the script lists. Then
   give them the short version in chat: the verdict, the single reason, and the two
   things to fix.
4. Name the building blocks to restudy by their `id` and `title` from `designBlocks`.
5. If `designCompare` in `hub/src/data/systemDesign.js` has an entry for this problem, give
   them its links as optional reading now that the round is over, and say that those
   write-ups are aimed at experienced candidates and go further than this round did. Never
   offer them before a round.
6. Append a line to `my/log.md`, and tell them to check the problem off on the site.

Rules for the debrief:

- Grade what was said and written, not what they meant. Do not fill gaps in their favor.
- If something was good, say it once and say why it worked.
- If they dispute a score, go back to what they said or wrote. Change it only if
  you misread them.
- Do not hand them a finished design to memorize. Explain what was missing and why it
  matters; if they want to see it done properly, they redo the problem another day.

## Mode 2: quiz on the building blocks (10 to 15 minutes)

For "quiz me on design basics", or before a mock when the blocks are new to them.

1. Choose five blocks from `designBlocks`. If they name blocks, use those. Otherwise
   prefer, in order: the `needs` of the problem they are about to do; blocks an earlier
   debrief listed for restudy; blocks they have not been quizzed on (check `my/log.md`).
   "The problem they are about to do" is the next round as "Pick the problem" defines
   it when the design track is in their plan: the first `[design] Design round:` line
   in `npm run plan -- all` that has no debrief. If the design track is off, ask which
   round they mean to do. If they have none in mind, or every design round in the plan
   has a debrief, go to the next preference.
2. For each one, ask its `check` question exactly as written and wait. They answer out
   loud and then type or dictate what they said. Do not give the answer, a hint or the
   block's `plain` text first.
3. Ask one follow-up on their answer: "why?", "what does that cost?" or "when would you
   not do that?".
4. Then grade that block in one line: solid, shaky or missing. Only now explain what was
   wrong or absent, briefly, and point them to the block on the site. There is no sealed
   key for these questions: judge the answer against the block's `plain`, `use` and
   `cost` and what is generally true, and if a point is debatable say so.
5. Move to the next block when they say so.

At the end, list the blocks by grade and append one line to `my/log.md` with the blocks
quizzed and the shaky ones. A quiz gets a log line, not a debrief.
