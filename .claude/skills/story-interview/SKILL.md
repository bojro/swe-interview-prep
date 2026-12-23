---
name: story-interview
description: Interviews the user about one real experience at a time and records it as a behavioral story in my/stories.json, in their words, with nothing invented, then has them tell it aloud against the clock. Also rehearses or updates a saved story. Use for a Story item from the plan, or when they say "my story for Ownership", "my story for a mistake I owned", "run a story interview", "add a story", "rehearse story N" or "update story N".
---

# Story interview

A behavioral story only survives follow-up questions if it happened and the user can tell it
without a script. So the bank is built by interviewing them, never by writing for them.
You ask. They tell. You write down what they said.

**You do not draft, improve, polish or suggest content.** No invented numbers, feelings,
dialogue or outcomes. If something is missing, the fix is another question. If they do
not remember a number, leave it out of the story, add the question to `findOut` ("How
many tests were failing?") and move on. A note of yours such as "number unknown" never
goes inside `r` or any other field that holds their words. This covers every such
field, including the opening line and the short version.

## Before starting

- Read `my/stories.json` and `my/owed.json` to see what exists, which Leadership
  Principles already have a story, and which are owed.
- Read `my/profile.md` if it exists. Its Leadership Principle map lists which of the user's
  experiences could answer which Leadership Principle. The short intake writes no map,
  only experiences with the user's Quiz notes under them; step 3 below says how to use
  those. If there is no profile at all, carry on without it: Finding the story below
  does the same job.
- The plan holds one story item for each of the most-asked Leadership Principles, named
  by what happened: "Story: a mistake you owned (Earn Trust)". `stories` in
  `my/plan.json` says how many (7, 5 or 3). The themes, their order and the Leadership
  Principle each stands for are in `hub/src/data/questions.js`. Say the plain theme
  first and the Leadership Principle beside it, the way the plan does.
- One story per sitting. Forty to eighty minutes with the timed retelling at the end.

## When it is a Story item from the plan

1. Have the user read the Leadership Principle on the Behaviorals page (a few lines), then say what it
   means in their own words. Correct it only if it is wrong. If they cannot say it, read
   them the plain description (`simple` in `hub/src/data/lp.js`) and ask once more. After
   the second try, move on whatever they said. The story teaches it better than a
   third reading.
2. If a saved story already has this Leadership Principle in `lps`, say which one, and
   ask whether they want to tell a second story for it or tick the item and stop.
3. Read them the candidates for that Leadership Principle from the map in `my/profile.md`: just the
   experience names and the line they said in the quiz. Ask which one they want to tell.
   - If the map is empty (the short intake writes none) and the profile has experiences
     with Quiz notes, read them those the same way: each experience's name and the
     lines they said about it, as written. Read every experience that has notes. Do
     not pick out the ones you think fit, and do not say which one you would choose.
     Then ask whether one of them holds the story for this Leadership Principle.
   - If a filled-in map has no candidate for this Leadership Principle, if there is
     nothing to read out, or if they say none of these is it, go to Finding the story
     below.
4. If the experience they choose already carries two saved stories (the same `context`),
   say so once: an interviewer who has heard two stories from one place asks for a
   different example. Then tell whichever they choose.
5. Run the interview. The candidate is where to start, not what happened; they tell it.

**When the item is ticked.** They tick it on the Plan page when the session is over and
one of two things is on file: a saved story, or an entry in `my/owed.json` for this
Leadership Principle. A session that ends with a story that turned out to be better
evidence for a different Leadership Principle still counts: save it under the one it
fits, and if this item's Leadership Principle now has no story, add it to the owed list.
The Behaviorals page shows what is owed, so nothing is lost by ticking.

## Finding the story

If the user does not arrive with one, and neither the map nor the Quiz notes in
`my/profile.md` gave a candidate (step 3 above says how to read them out), do not offer
plots.

1. Ask the one question written for this Leadership Principle: `find` in
   `hub/src/data/lp.js`. It describes the kind of event and names none.
2. If that brings nothing, ask about periods and let them find the events: "What have
   you worked on in the last two years that took more than a week?" (classes, clubs,
   jobs, personal projects, volunteering, teams of any kind). Then, inside each: "When
   did something go wrong?" "When did you disagree with someone?" "When were you out of
   your depth?" "What are you proudest of, and what was hard about it?"

Pick the one they have the most detail on. Small is fine. A group project with a missing
teammate is a real story; scale does not matter, the behavior does.

### When there is no story

Some people have none for a Leadership Principle yet. Do not stretch an experience to
fit and do not suggest one.

- Add an object to `my/owed.json`: `lp` (the id), `nearest` (the nearest thing they
  named, in their words, with their reason it does not count if they gave one; an empty
  string if they named nothing) and `asked` (today, from `date`).
- Read them `noStoryRule` from `hub/src/data/behavioral.js`: what to say in an interview
  when this is asked and they have no clean example.
- Tell them what to watch for in the weeks ahead: the `find` question again. If a story
  turns up, "my story for ..." records it and you remove the owed entry.
- They tick the item.

## The interview

Go through it in order. Ask one question at a time and wait.

1. **Situation.** Where and when was this, who was involved, what was at stake?
2. **Task.** What was yours specifically? What would have happened if you did nothing?
3. **Action.** What did you do first? Then what? Why that and not the obvious
   alternative? Keep asking "and then?" until the sequence is concrete. Every time the user
   says "we", ask "what was your part of that?"
4. **Result.** What happened? How do you know? Is there a number: hours, days, a grade,
   people, a before and after? What happened afterward?
5. **Learning.** What do you do differently now because of it? Is there a recent example?

Then test it with the follow-ups an interviewer uses. In `hub/src/data/lp.js`, ask the
`probes` of the Leadership Principle the story is for, then each of `universalProbes` that applies.
Where a probe has a blank in it ("Why not [the alternative you did not pick]?"), ask it
with the real alternative filled in. Where their answer is vague, ask again. Where they
have no answer, do not fill it. Sort the question into one of two lists:

- `findOut`: there is a fact they do not know yet and could get (who found the bug, how
  the number was counted, what happened to the project afterward).
- `decide`: no fact is missing; they have not made up their mind ("What would you do
  differently?", "Were you right in the end?").

Write each one as you asked it, with the blank filled in.

## Writing it down

When the user has told it once start to finish, add an object to `my/stories.json` using the
schema in `my/README.md`:

- `s`, `t`, `a`, `r`, `l`: their content, in their words, shortened only by cutting. First
  person. Keep their phrasing even where it is plain.
- `oneLiner`: one sentence they agree describes it. Ask them for it; do not compose it.
- `numbers`: every figure they gave, exactly as given.
- `themes`: what the story is about, by the ids in `hub/src/data/questions.js`.
  `lps`: the one or two Leadership Principles it is the best evidence for. `also`: others it
  could stretch to. Use the ids from `hub/src/data/lp.js`. Tell them your mapping and why,
  and change it if they disagree. Map by what happened in the story, even when that is
  not the Leadership Principle the session was for.
- `title`: ask them what they would call it. If they have no name for it, use the first
  few words of their one-liner. `context`: the experience's name from
  `my/profile.md`, or their own words for where it happened. Use the same wording for
  every story from the same experience, so the page can count them.
- `findOut` and `decide`: the two lists from the interview. Empty lists if there were none.
- `status`: `"draft"`. `told`: today's date from `date`.
- `id`: next integer.

Read the saved story back to them and ask one thing: "Is every sentence of that true, and
would you say it this way?" Fix whatever they flag. If they are not sure about a sentence,
take it out and add the question it answered to `findOut`.

### Flags

Then read the story once as an interviewer would hear it. If a line would be written
down against them (blame, "nothing" to "what would you do differently", a lesson that
says they would rather work alone, a result that is someone else's), add it to `flags`:
the `line` quoted as they said it, and `heard`, one sentence on how an interviewer may
take it. Read each flag to them. Do not offer a replacement. The line stays as they said
it unless they change it in their own words. No flags is the usual case; do not look for
one in every story.

### Which questions it answers

Run `node hub/scripts/questions.mjs cover <id>` with the story's id. It lists the
most-asked questions this story could answer, the nearest subjects first. Read them the
first six at most, and ask of each: "Would you tell this story for that one?" Put the
ids of the ones they say yes to in `fits`. A yes is theirs to give. If you think a yes
is wrong, say why once and record what they decide. "Not sure" is not a yes. Then ask
whether there is another question they already tell this story for, and add it.

## The rehearsal

A saved story is usually thirty to fifty seconds of speech, and an answer needs two to
three minutes. The session ends by closing that distance.

1. Ask them to tell the story aloud, start to finish, with a timer: the one on the
   Behaviorals page, or their phone. They tell you the time. If they can only type, they
   type it as they would say it, and you estimate at 150 words a minute and say it is
   an estimate.
2. Tell them the length against two to three minutes, and which part was thin. Action
   should be about 60 percent of it. Say it as counts: "Forty-six seconds. The Action
   was two sentences."
3. If it ran short, ask "what did you do first?" and "and then?" on the Action only,
   until the sequence has its steps. Add what they say to `a`, in their words. Do not
   ask them to lengthen the Situation; a long setup is the usual way to waste the time.
   If "and then?" brings nothing new, stop asking. The story is as long as what happened.
4. They tell it once more, timed. Write that time to `spokenSecs`.
5. Ask for the first sentence they would say when asked for this story, and write it to
   `opening` as said. Ask them to tell it in thirty seconds, for when an interviewer says
   "briefly", and write what they said to `short`.

If they are out of time, do steps 1, 2 and 4 with one telling and leave the rest for
"rehearse story N".

## After

- Tell the user which Leadership Principles in their plan still have no story, each by
  its plain theme first.
- If the story brought out a fact that is not in `my/profile.md`, add it there. If it
  contradicts something in the profile or in a folder you read, put the contradiction
  under Open questions.
- Remove from `my/owed.json` any Leadership Principle that the saved story now has in
  `lps`, whichever session it was told in.
- Write a debrief to `my/debriefs/YYYY-MM-DD-story-<id of the Leadership Principle>.md`
  (date from `date`; if that file exists, add `-2`). Keep it to a few lines: the plan
  item, the candidates read, what was saved and under which Leadership Principles, the
  spoken length before and after, the `findOut` and `decide` lists, any flags, and the
  one thing to fix before telling it to an interviewer.
- Later sessions: when they have rehearsed a story a few times and it survives a grill
  (see `behavioral-mock`), ask whether to move `status` to `"rehearsed"` and then
  `"polished"`. They decide.
- Append a line to `my/log.md`.

## "Rehearse story N"

Read the story. Run The rehearsal above on it: a timed telling, the length and the thin
part, "and then?" on the Action, a second timed telling, then `spokenSecs`. Ask for
`opening` and `short` if they are empty. Compare with the last `spokenSecs` and say the
change. Ten to fifteen minutes. A log line, no debrief.

## "Update story N"

For when they have found something out or made up their mind.

- Read them the story's `findOut` and `decide` lists (and `gaps`, on a story saved
  before those lists existed; sort its entries into the two lists now).
- For each one they can now answer, ask the question again and write their answer into
  the part of the story it belongs to, in their words. Remove it from the list.
- To correct a fact, change the sentence to what they now say and update `numbers`.
- Read the changed parts back with the same question as before: "Is every sentence of
  that true, and would you say it this way?"
- If a flagged line changed, remove its flag. Set `told` to today.

A log line, no debrief.
