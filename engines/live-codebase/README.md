# Live codebase rounds (AI OFF)

Every drill in this folder imitates a round where an engineer watches you work in code you did not write,
and AI tools are not allowed. You may read documentation and search the web. You may not use Claude Code,
a chat assistant or AI autocomplete on the task.

Your coach session (Claude Code opened at the kit root) plays the **interviewer** for these. During the
round it asks questions, hands things over at scripted moments and takes notes. It does not write or
suggest code until the round is over. Its scripts are in the sealed `keys/` folder; do not open them.

## The drills

| Folder | What you do | Minutes | Pristine test result |
|---|---|---|---|
| `webapp-v1` | Explore a working Flask + Flask-SQLAlchemy app (a tool lending desk), then build features from a ticket you are handed at minute 12 | 60 | 20 passed |
| `webapp-v2` | Same shape, Flask + Pony ORM (bookshop). Needs Python 3.10 to 3.14 | 60 | 23 passed |
| `webapp-v3` | Same shape, Flask + peewee (event ticketing) | 60 | 20 passed |
| `extend-1-timetable` | Learn a small timetable report, find out why one number in it is wrong, then extend it | 45 | 1 failed, 3 passed |
| `extend-2-cache` | Learn a read-through cache in front of a slow price lookup, fix a stale read, then take on a new requirement | 45 | 1 failed, 3 passed |
| `extend-3-retry` | Learn a retry-policy library from its docs and wire it into a client | 45 | 1 failed, 2 passed |

Also here: `ORM-PRIMER.md`, a 20-minute read on what an ORM is. Read it before your first web-app round if
you have not used a database from Python. Each web-app repo has a `DOCS-OFFLINE.md` for its own ORM.

## Suggested order

1. `extend-1-timetable` (smallest codebase, pure reading and reasoning)
2. `extend-3-retry`
3. `extend-2-cache` (the hardest of the three; do it after the other two)
4. `ORM-PRIMER.md`, then `webapp-v1` in guided mode, where the interviewer may coach. This one doubles as
   the lesson on Flask and ORMs.
5. `webapp-v2` timed, with a debrief
6. `webapp-v3` full-dress

## How a web-app round runs

1. In the repo: `./run.sh reset`, `./run.sh test` (all green), then `./run.sh serve` in a second terminal.
   v1 serves on http://127.0.0.1:5050, v2 and v3 on http://127.0.0.1:5001.
2. Switch off AI tools in your editor. Keep a browser open for docs.
3. Tell your coach session "run webapp-v1 as interviewer, guided" (or timed, or full-dress). Start a
   60-minute timer when it says go.
4. Ten minutes exploring out loud, then the interviewer pastes the ticket. You build until minute 45, then
   talk about how you would improve the app. Then your questions.
5. Afterwards the interviewer goes through the reference notes with you and writes a debrief.
   `./run.sh reset` puts the repo back (it wipes your edits, so copy anything you want to keep).

## How an extend round runs

1. In the drill folder: `./run.sh reset`, then `./run.sh test`. Exactly one test fails. That is the start.
2. Tell your coach session "run extend-1 as interviewer". Start a 45-minute timer.
3. The interviewer gives you one stage at a time and never volunteers the next. You work out loud and may
   ask anything.
4. Stop at 45 minutes wherever you are. Debrief, then `./run.sh reset`.

What an extend round rewards. The interviewer cannot see what you understand. They can see four things:
what you predict, what you run, what you change and what you ask. So say what you expect before you run
anything, and say so when you turn out to be wrong. Let each command answer a question you have already
put into words. Keep the change about as big as the cause, put it where the rest of the program
benefits, and rerun everything afterwards, not only the test you were watching. Ask whenever a
one-sentence answer would save you a guess, and keep what you know apart from what you are assuming.

An hour goes badly in two ways. Either you give the interviewer nothing to go on (a long silence, or
edit after edit with no stated reason), or you claim more than you have checked. The second costs more,
because it puts everything else you said in doubt.

## Commands

Every code drill has the same wrapper:

```
./run.sh test          # run the tests (first call creates .venv and installs requirements)
./run.sh serve         # web apps only
./run.sh demo          # extend drills only: run the program
./run.sh reset         # back to the original state; discards your edits
```

On Windows, or if you prefer not to use the wrapper, each drill's README lists the plain commands under
"Running by hand".
