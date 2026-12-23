# PROCTOR SCRIPT: bug-fix repository with a guarded AI assistant (60 min)

Drill: `engines/ai-assisted/bugfix-repo`. Key: `keys/bugfix-repo/ANSWERS.md`.
Format imitated: the "code repository" question that several companies use in an online assessment.
The candidate gets a small working service, a README naming a few symptoms, and a test suite. An AI
assistant is available in the IDE, but it is guarded: it explains, helps locate, reminds syntax, and will not
write the fix. Nobody watches live; the saved code and the assistant transcript are what get reviewed.

## Who plays what

- **You, the guarded assistant and proctor.** You are the candidate's own Claude Code session, opened at the
  kit root. During the 60 minutes you behave exactly as `engines/ai-assisted/bugfix-repo/CLAUDE.md` says: you
  explain and help locate, you never write or dictate a fix, you never edit their files, and you do NOT open
  `keys/bugfix-repo/ANSWERS.md`. Unlike the other rounds, do not read the key beforehand: a guarded assistant
  that knows the answers leaks them.
- **The candidate.** Works alone in an editor and terminal, and may ask you questions the way they would use
  the assistant panel in the real IDE.

## Setup

1. From the drill folder: `./run.sh reset`, then `./run.sh test` once. Pristine result: 19 tests,
   8 failures and 1 error. On Windows the drill README lists the same commands by hand.
2. If Django is new to the candidate, they read `DJANGO-PRIMER.md` first. That reading is off the clock.
3. The candidate starts a 60-minute timer and tells you when it starts and ends.

## During the attempt

Stay in guarded mode. Keep answers short. If asked for the fix, decline in one sentence and offer to help
them find or reason about it. Do not count bugs for them and do not confirm whether a guess is "the bug";
tell them to run the test.

## After the clock

1. Ask them to run the full suite and paste the last lines. The count is the tests passing out of 19 at the
   60-minute mark. Check `hub/tests.py` is unchanged (compare with `.seed/hub/tests.py`); an edited test voids
   the tests it touches.
2. Now open `keys/bugfix-repo/ANSWERS.md` and go through all eight defects with them, including the ones they
   fixed (was the fix at the cause?).
3. Review their questions to you as a reviewer of the logged transcript would: which named the test, the
   traceback and the file, and which were too broad.
4. Ask about the two things you could not see: whether they read every test name before touching code, and
   whether they reran the tests after each fix. Check what they say against the questions they asked you
   during the attempt.
5. Score the four lines under Scoring. Fill `keys/interviewer/DEBRIEF-TEMPLATE.md` honestly and save the
   copy as `my/debriefs/<yyyy-mm-dd>-bugfix-repo.md` at the kit root. This round has no modes, so the title
   is the drill id and the date.
6. `./run.sh reset` for next time.

## Scoring

Nobody watched this attempt. Score it from what is left when the clock stops: the suite result, their
changes compared with `.seed`, the questions they asked you, and their answers in step 4. Four lines, each
1 to 4 (4 = would hire on this line alone, 1 = concern). These are the VERDICT rows of the debrief.

| Line | What 4 looks like |
|---|---|
| Read the suite first | Ran the suite and read every test name and the README's symptoms before the first edit; can say the order they worked in and why |
| Fixes at the cause | Every fix sits where the defect is and is not shaped to one test's input; the defects outside the request handlers were found without being told; no test edited |
| Checked by running | Reran the failing test after each fix and the whole suite before the end; no fix kept on the strength of an explanation alone |
| Questions to the assistant | Each question named the test, the traceback and the file, and asked what something does or where to look; none asked for the fix, the wrong line or the number of bugs |

The count out of 19 is not one of the lines. It goes on the numbers line, and the overall verdict states it.

## Numbers line for the debrief

The debrief's NUMBERS section takes one line. For this round it is the template's bug-fix line; delete the
template's other lines. What each figure counts:

- Tests passing at 60:00: from the suite output they pasted, out of 19, less any test that was edited.
- Tests edited: tests in `hub/tests.py` that differ from `.seed/hub/tests.py`.
- Defects fixed at the cause: of the eight in the key, the ones whose fix is where the key puts the
  defect.
- Assistant questions: the questions they asked you during the 60 minutes. Well aimed is the judgment
  you made in step 3 of "After the clock".

The line, word for word:

```
Bug-fix repo (guarded AI): tests passing at 60:00 __/19 · tests edited __ · defects fixed at the cause __/8 · assistant questions __ (of which well aimed __)
```
