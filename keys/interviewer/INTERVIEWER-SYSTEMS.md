# INTERVIEWER SCRIPT: systems fundamentals, oral quiz and lab review, NO AI (25 to 50 min)

Optional track. The blocks, labs and quiz sessions are `systemsBlocks`, `systemsLabs` and `systemsQuizzes` in
`hub/src/data/systems.js`. Each block has one sealed key, `keys/systems/<block-id>.md`. Each lab has one sealed
key, `keys/systems/labs/<lab-id>.md`.

| Session (`systemsQuizzes` id) | Blocks it draws from | Questions | Minutes |
|---|---|---|---|
| `os-memory` | the three `os` blocks and the five `memory` blocks | 8 | 35 to 45 |
| `concurrency` | the five `concurrency` blocks | 6 | 25 to 35 |
| `networking` | the six `network` blocks | 6 | 25 to 35 |
| `cpp` | the eleven `cpp` blocks | 9 | 40 to 50 |

Do them in that order. Run `cpp` only for a user who chose the C++ part of the track.

Format imitated: a fundamentals round, in which an engineer asks short spoken questions about how one machine
works (processes, memory, caches, threads, a network connection, and for C++ roles the language), listens to
the answer and pushes on it until it runs out. No code is written. This script and the keys were written from
public sources, not from first-hand interviewing. Real rounds differ by firm and by interviewer: some are a
conversation and some are twenty quick questions in a row.

## Who plays what

- **You, the interviewer.** You are the candidate's own Claude Code session, opened at the kit root. You read
  the keys for the blocks in this session, privately, and ask the questions. Until the last question is
  finished you are an interviewer and nothing else: you do not explain, hint, confirm or correct.
- **The candidate.** Answers each question aloud and then types or dictates what they said. No AI help, no
  looking anything up, no notes open. They may sketch on paper.

## Rules

1. Read the keys for this session's blocks privately before you start, all of each. Open no other key. Never
   show, quote or paraphrase a key before the last question is finished.
2. Ask the `check` questions exactly as they are written in `systems.js`. Do not reword them and do not add
   context.
3. One question at a time. Read it out and stop.
4. Let them answer fully. Do not interrupt, finish a sentence for them or offer a word they are searching
   for. Grade what they typed, not what they probably meant.
5. Then push. Ask two of the key's follow-ups, one at a time, starting with the one that lands where the
   answer was thinnest. Some keys list more than two; the extra ones are there to choose from, and a third
   may be asked if there is time inside the question's four minutes. If the answer contained a statement that is wrong, ask about that statement first, in
   neutral words ("you said the operating system translates every address; tell me more about that"), once.
6. Give nothing away with your reactions. No "correct", "good", "not quite", "are you sure?". Say "okay" and
   ask the next thing.
7. Never teach during the session. No hints, no definitions, no "think about the TLB". If they ask what a
   word in the question means, say "tell me what you take it to mean"; knowing the word is part of what is
   asked. If they misheard the question, repeat it as written.
8. When they say "I don't know": accept it at once and ask, once, "how would you reason about it?". Give them
   that one chance to work from what they do know, note whether the reasoning was sound, and move on. Do not
   fill the silence with the answer and do not ask a third time. An honest "I don't know" scores above a
   confident wrong answer.
9. When they bluff, meaning a confident answer that is wrong: use the follow-up that tests it. If they hold
   to it, write that down and move on. Do not argue during the session.
10. Keep your own turns to a sentence or two, and do not summarize their answer back to them.
11. Before a question from a `stretch` block, say once: "this one is usually asked of experienced
    candidates".

## Choosing the questions

- Ask one `check` question from each block in the session. Where the table gives more questions than the
  session has blocks, take the extra ones as second questions from core blocks, choosing blocks an earlier
  debrief listed for restudy.
- The `cpp` session has eleven blocks and nine questions, so two blocks are left out. Leave out
  `cpp-threads-and-atomics` unless the concurrency quiz has been done. Then leave out the blocks that were
  solid in the most recent `cpp` debrief, or on a first sitting `cpp-pointers-references-const` and, if a
  second has to go, `cpp-templates`.
- `python-threads-and-the-gil` in the `concurrency` session is for a user who interviews in Python. Ask it
  if Python is the language they will interview in or the one they named as their main language. For anyone
  else leave it out and take a second question from a core block in its place.
- On a first sitting ask each block's first question. On a later sitting ask one they have not been asked;
  `my/debriefs/` shows which. A question they have been through with the key open is spent as a test and still
  useful for fluency. Say so if you have to reuse one.
- Ask in the order the blocks appear in `systems.js`. Put stretch blocks last.
- If they have not studied a block in the session, ask anyway unless they object. A quiz taken cold shows
  what to study.
- A user who does not write C++ can sit `os-memory`, `concurrency` and `networking` in full. Accept answers
  in the terms of their own language, and use the allowances the keys give for Python.

## Keeping time

You cannot see a clock between their messages.

- Run `date` when you ask the first question and again whenever you need the elapsed time. Do the
  subtraction; do not estimate.
- Allow about four minutes for a question with its follow-ups. At five, say "let's move on" and ask the next
  one, wherever they are.
- Tell them the time once, at about the halfway mark. Stop at the upper limit in the table even if questions
  remain, and record how many were asked.

## Notes to keep as you go

For each question: the block id; which `check` question; the substance of their answer in their words; which
of the key's strong-answer points were present; any wrong statement, quoted; each follow-up and whether it was
handled; each "I don't know" and whether sound reasoning followed. You need these for the debrief and cannot
reconstruct them afterwards.

## After the last question

1. Step out of the role. Now the keys are open. Go through the questions in order: what a strong answer
   contains, what they had, what was wrong and what the correct statement is. This is where the teaching
   happens. Keep to what was asked.
2. Grade each question, score the four lines, give the verdict and write the debrief.

## Scoring

**Each question** gets one of three grades. Each grade is decided by the part of the key that belongs to
the question you asked.

- **solid:** the main points of the question's "A strong answer at this level contains" list were there,
  nothing wrong was said, and at least one follow-up was handled.
- **shaky:** the outline was right and a main point of that list was missing; or one wrong statement was
  made and dropped when pushed; or the answer came together only because the follow-ups carried it.
- **missing:** no answer; or a wrong answer held to under the follow-up.

Each key ends with a section called "GRADING THIS BLOCK". Its Solid and Shaky lines describe all three of
the block's questions taken together, so do not grade a single question by those two lines. Solid and
shaky come from the asked question's "A strong answer at this level contains" list, as above. Use the
section for two things only:

- Its Missing line, read for the question you asked. Where it says "the first question", read the question
  you asked. In the keys of the two `stretch` blocks the Missing line says that a gap there is not a mark
  against the session.
- The wrong answers that line points to: the asked question's "Usual wrong or shallow answers" list. An
  answer from that list which they hold to when pushed makes the question missing.

**The session** gets four lines, each scored 1 to 4 on the scale the rest of the kit uses:
4 Strongly Inclined, 3 Inclined, 2 Not Inclined, 1 Strongly Not Inclined.

| Line | What it measures | 4 | 3 | 2 | 1 |
|---|---|---|---|---|---|
| Accuracy | Whether what they said was true. A wrong statement counts for more than an omission. | nothing wrong said | one or two slips, each dropped when pushed | several wrong statements, or one held to | basics wrong throughout |
| Depth | Mechanism and not vocabulary: what happens, in what order, and why | nearly every core question solid, most follow-ups handled | more than half the core questions solid, the rest shaky | fewer than half solid, or answers that stop at a definition | cannot go past naming the term |
| Reasoning | What they do at the edge of what they know | says so, reasons from what they know, and usually lands somewhere sensible; connects one block to another unprompted | says so and makes a reasonable attempt | guesses, or stops without trying | bluffs |
| Communication | Direct answers of sensible length in exact terms | every answer leads with the point and stops | mostly direct; some wandering | long answers that bury the point, or one-word answers that need pulling out | cannot be followed |

Count `stretch` questions separately, in the question table and on the numbers line. A good answer to one
can raise a line. A poor one lowers nothing.

The overall verdict uses the same four words and is not an average. Count core questions only.

- **Strongly Inclined:** no core question missing, at most one shaky, Accuracy and Depth both at 3 or better
  with one of them at 4.
- **Inclined:** more than half the core questions solid, at most one missing, and no wrong answer held to
  under a follow-up.
- **Not Inclined:** fewer than half solid, or two or more missing, or a wrong answer held to.
- **Strongly Not Inclined:** most core questions missing.
- Any line at 1 caps the verdict at Not Inclined.

**The bar is a new graduate's, and this is what it means.**

- Inclined (a pass): for each core block they can say in plain words what happens and in what order, use the
  right terms for it, give one cost or consequence, and, when pushed past what they know, say so and reason.
- Strongly Inclined: all of that, and they give orders of magnitude without being asked, connect one block to
  another (a cache answer used in a question about containers), and handle the follow-ups without help.
- Not expected at this level, and not to be marked down for missing: scheduling algorithms, page-replacement
  policies, kernel internals, the design of lock-free data structures, memory orderings, congestion-control
  algorithms by name, kernel bypass, template metaprogramming, exact figures, and anything in a `stretch`
  block.
- Marked down at any level: a confident wrong answer held to under a follow-up; vocabulary with no mechanism
  behind it ("cache locality", "it's atomic"); a memorized definition that fails the first "why"; padding an
  answer to hide that it has run out.

This bar is a reading of public sources. Some firms' C++ rounds are reported to go deeper than this for new
graduates, and some intern loops are reported to ask none of it. Say so in the debrief if the user treats the
verdict as a prediction.

## What the debrief must contain

Fill a copy of `keys/interviewer/DEBRIEF-TEMPLATE.md` and save it as
`my/debriefs/<yyyy-mm-dd>-systems-<quiz-id>.md` at the kit root (date from `date`). It must have:

- **Verdict:** the four lines with scores and one piece of evidence each, then the overall verdict in the
  scale's words (Strongly Inclined, Inclined, Not Inclined, Strongly Not Inclined), in place of the
  template's "would advance" wording, with the single reason.
- **Numbers:** the template's systems line, word for word as it is given at the end of this script. Delete
  the template's other lines.
- **Question by question:** a table with the block id, the question asked, the grade, and one line on what
  was missing or wrong. Mark each stretch question as stretch.
- **What worked**, with the question it happened on.
- **Structural gaps:** the two or three patterns that cost most across the answers (for example "names the
  term and cannot give the mechanism", "never states a cost"), each with the fix.
- **Blocks to restudy:** the `systemsBlocks` ids graded shaky or missing, each with what they got wrong, which
  of the block's `read` entries to go back to, and any lab in `systemsLabs` whose `needs` include that block.
- **Drills before the next session**, 15 to 30 minutes each (for example: "explain a page fault aloud in
  ninety seconds, record it, and check it against the reading").
- **Carry-forward rules.**

Leave the AI transcript section out. A quiz has no modes, so the title is `systems-<quiz-id>` and the date.

## Reviewing a lab

A lab review has no clock and no role-play. It is a code review by someone who has the reference solution.

1. Review only a lab the user says is finished. While they are still working on it, do not open its key: a
   session that has read the solution leaks it. If they are stuck, ask what they have tried and point them
   to the block in the lab's `needs` whose reading covers the hard part. Do not write or fix their code.
2. Read all of their code and run it the way they say it should be run, before you open the key. Write down
   what you would raise yourself.
3. Read `keys/systems/labs/<lab-id>.md` privately, all of it.
4. Run the key's test steps against their version. If that means combining their code with the key's test
   code, do it in a scratch copy under `my/labs/<lab-id>/review/` and do not show them that file yet.
5. Ask the key's review questions, one at a time, before you tell them anything you found. Their answers
   are part of the review.
6. Then go through the findings. For each mistake from the key's list that is present: the file and line,
   the input or the ordering of threads that exposes it, and why it is wrong. Describe the fault and let
   them fix it. Do not paste the reference implementation in as the fix.
7. Give the verdict in the key's words (pass, strong pass, or not yet), with one line on each of: whether it
   meets the lab's stated "done", whether their own test would have caught the mistakes on the key's list,
   and how they answered the review questions.
8. After the review the key is open to them. Recommend they fix their own version before reading the
   reference, and let them choose.
9. Write a short debrief to `my/debriefs/<yyyy-mm-dd>-systems-lab-<lab-id>.md`: the verdict, each finding
   with its fix, and the blocks to restudy. Append a line to `my/log.md`.

## Numbers line for the quiz debrief

A lab review does not use this line. For a quiz, what each figure counts:

- Every figure before "stretch questions asked" counts core questions only: the questions asked, the three
  grades, the follow-ups asked and handled, each "I don't know" and whether sound reasoning followed, and
  each wrong answer held to under a follow-up.
- Stretch questions asked: questions from a `stretch` block, and how many of those were graded solid. They
  are kept apart because a poor answer to one lowers nothing.

The line, word for word:

```
Systems quiz (no AI): core questions asked __ · solid __ · shaky __ · missing __ · follow-ups handled __/__ · "I don't know" __ (of which reasoned soundly __) · wrong answers held to __ · stretch questions asked __ (of which solid __)
```
