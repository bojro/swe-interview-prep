# AI-assisted rounds

Three kinds of round where an AI tool is part of the format. They differ in how much the AI is allowed to
do, and in each one the thing being graded is you: what you ask, what you accept, and whether you can
explain what ends up in the code.

| Folder | Format | AI policy | Minutes | Pristine test result |
|---|---|---|---|---|
| `bugfix-repo` | Fix a small Django service until its test suite passes. Nobody watches; the saved code and your questions to the assistant are what get reviewed | **guarded**: the assistant explains and helps you find things, and will not write the fix | 60 | 19 tests: 8 failures, 1 error |
| `api-repair-1` | Repair a FastAPI service (subscriptions, coupons, refunds) with an AI coding agent while an interviewer watches; new requirements arrive part way through | **agent**: a full coding agent, used under observation | 60 | 10 failed, 15 passed |
| `api-repair-2` | Same shape: inventory, shipments, carrier webhooks | agent | 60 | 9 failed, 15 passed |
| `build-from-prompt` | Build a small working tool from a one-paragraph prompt, then demo it. Five prompts | **open**: any use of the assistant, graded on how you use it | 75 | none (you start from an empty folder) |

## Suggested order

1. `bugfix-repo`, after reading its `DJANGO-PRIMER.md` (30 minutes, off the clock)
2. `api-repair-1` in guided mode (the interviewer may coach). Read `../live-codebase/ORM-PRIMER.md` first
   if databases from Python are new to you
3. `build-from-prompt` prompt 1, then prompt 4
4. `api-repair-2` full-dress
5. The remaining build prompts: 2, 5, then 3 (the web service)

## Two sessions, two jobs

The API-repair and build rounds use **two separate Claude Code sessions**:

- Your **coach session**, opened at the kit root, plays the interviewer. It keeps the script (from the
  sealed `keys/` folder), hands over new requirements at the scripted minute, asks you why you accepted a
  change, and writes an honest debrief afterwards. It does not touch the code during the round.
- A **second, fresh session**, opened inside the drill folder, is "the AI in the environment". It knows
  nothing about the interview. All coding prompts go there. Each of these folders has a short `CLAUDE.md`
  that tells that session to stay inside the folder and to ignore the coaching instructions higher up.

The interviewer cannot see your screen. Say what you are doing, what you asked the agent, and what it
changed. At the end, export the agent session (`/export`) so the interviewer can review your prompts.

For `bugfix-repo` there is only one session: the coach session acts as the guarded assistant, following the
rules in `bugfix-repo/CLAUDE.md`.

## How an API-repair round runs

1. In the repo: `./run.sh reset`, then `./run.sh test` once to see the failing count.
2. Open a second terminal in the same folder and start the agent session (`claude`). Leave it idle.
3. Tell your coach session "run api-repair-1 as interviewer, guided" (or timed, or full-dress). Start a
   60-minute timer when it says go.
4. Minutes 0 to 35: the brief (`BRIEF.md`) and the failing suite. Around minute 35 the interviewer pastes
   new, loosely written requirements. Last minutes: you walk through what you changed and why, then ask your
   own questions.
5. Afterwards: the debrief, then `./run.sh reset`.

What is graded: running the tests first and letting failures guide you, root causes instead of patches,
small targeted changes, checking as you go, prompts that carry context, reading every diff before accepting
it, being able to explain every line you kept, asking questions when a requirement is loose, and thinking
out loud.

## Commands

```
./run.sh test          # run the tests (first call creates .venv and installs requirements)
./run.sh serve         # start the service (bugfix-repo and api-repair-1: port 8000, api-repair-2: 8003)
./run.sh reset         # back to the original state; discards your edits
```

On Windows, or if you prefer not to use the wrapper, each drill's README lists the plain commands under
"Running by hand". `build-from-prompt` has no code to test or serve; its wrapper has one job,
`./run.sh new <prompt-number>`, which makes the attempt folder and its virtual environment (on Windows:
`py -3 new_attempt.py <prompt-number>`).
