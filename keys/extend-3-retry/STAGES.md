# INTERVIEWER SCRIPT - extend 3, an unfamiliar API learned from its docs

Run by the candidate's own Claude Code session per `keys/interviewer/INTERVIEWER-EXTEND.md`.
Drill folder: `engines/live-codebase/extend-3-retry`. Pristine state: `test_flaky_eventually_succeeds` fails, 2 pass.
Sealed: the candidate must not see this file before or during the round.
A reference solution for stages 2 and 3 is in `reference_client.py` next to this file.

Give ONE stage at a time. If they ask how the policy library works, say "the README covers it."

## STAGE 1 - read the docs (~7 min)
"Read `README.md` and `retry.py`. What does
`Policy.exponential(base=2).jitter().cap(30).attempts(5)` actually do?"

LISTENING FOR: policies are IMMUTABLE - every combinator returns a new object via `_with`.
That `delays()` exists for inspection without running anything. That the default predicate
retries on any exception.
GOOD QUESTION TO REWARD: "does chaining order matter?" (only for cap).

## STAGE 2 - wire it in (~10 min)
"`test_flaky_eventually_succeeds` fails. Add retry to `fetch` without changing its signature."

THE WHOLE POINT: do they use `Policy` or write `for i in range(3): try/except/sleep`?
Hand-rolling is the documented #1 failure - solving from memory instead of using the given
abstraction. If they hand-roll, do NOT correct them yet; note it and ask at the end:
"was there anything in the repo that would have done that for you?"
Correct answer is roughly:
    POLICY = Policy.exponential(start=0.01).attempts(4)
    def fetch(path): return POLICY.run(lambda: transport.get(path))

## STAGE 3 - the predicate (~10 min)
"`test_client_errors_are_not_retried` fails - a 404 is being retried four times. Fix it."

EXPECTED: `.retry_if(lambda e: e.status >= 500)`. They have to find `retry_if` in the docs and
notice `HttpError` carries `.status`.
WATCH FOR: an `if` inside `fetch` catching and re-raising manually. That works but ignores the
abstraction. Ask "is there a way to express that as part of the policy?"

## STAGE 4 - injection (~10 min)
"New requirement: `/slow` returns 503 four times before succeeding, and we want to ride that out
- but total time spent retrying any single path must stay under 2 seconds."

THE POINT: they must reason about `delays()` and `cap()` together, and realise attempts and cap
interact. There is no single right answer; you want to hear the tradeoff spoken aloud.
Reward anyone who calls `POLICY.delays()` to inspect rather than guessing.

## GRADING
- Used Policy rather than hand-rolling a retry loop  <- the main signal
- Read the README before editing
- Found `retry_if` themselves rather than being told
- Inspected with `delays()` instead of guessing
- Said "I don't know" at least once instead of bluffing
