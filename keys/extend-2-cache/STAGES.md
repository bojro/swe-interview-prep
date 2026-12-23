# INTERVIEWER SCRIPT - extend 2, a cache with one timestamp doing two jobs

Run by the candidate's own Claude Code session per `keys/interviewer/INTERVIEWER-EXTEND.md`.
Drill folder: `engines/live-codebase/extend-2-cache`. Pristine state: `test_price_change_reaches_a_till_that_keeps_reading` fails, 3 pass.
Sealed: the candidate must not see this file before or during the round.
Next to this file: `reference_stage3.diff` and `reference_stage4.diff` (apply in that order from the
drill folder with `patch -p1 < <file>`), and `stage4_check.py` (copy into the drill folder as
`test_stage4.py` after the clock).

Give ONE stage at a time. If they ask what the cache promises or how time works in the tests, say
"the README covers it."

## STAGE 1 - two calls to get (~8 min)
"Read `README.md` and the code. Then walk me through two calls to `get`: one for a key the cache has
never seen, and one for a key it is already holding. Tell me what gets written down each time."

LISTENING FOR: a miss calls `source.lookup`, stores `Entry(value, now)` and then runs `_evict`. A hit
returns the stored value and ALSO writes: it sets `entry.stamp = now`. That freshness is
`now - stamp < ttl`, and that eviction drops the entry with the smallest `stamp`. That the clock is
passed in and the tests move it by hand, so nothing sleeps. That the README makes two separate
promises, one about age since fetch and one about recency of use.
STRONG: they say out loud that `stamp` is read in two places for two purposes. Do not confirm that it
matters. Say "noted" and move on.
GOOD QUESTION TO REWARD: "is ttl measured from when the value was fetched or from when it was last
read?" Answer: "The README says which."

## STAGE 2 - say what is wrong before touching it (~8 min)
"One test fails. Before you change anything, tell me what you think is going on, and what you would
run to check."

TRUE CAUSE: `Entry.stamp` means two things. `_evict` reads it as "last used", which is why a hit
moves it forward. `_is_fresh` reads the same field as "fetched at". Every hit therefore makes the
value look newly fetched. A key that is read more often than once per ttl never expires, so the till
in the failing test sees the old price for ever. A key left alone for longer than the ttl does
expire, which is why `test_price_change_is_seen_after_the_ttl` passes.

A GOOD HYPOTHESIS explains both tests at once: why the idle key expires and the busy key does not.
It names the line (`entry.stamp = now` on the hit path) and the reader that misuses it (`_is_fresh`).
A cheap check: print `entry.stamp` on each read in the failing test, or run `./run.sh demo` and
watch fifteen reads in a row come "from the cache" across a 30-second run with a 10-second ttl.
A WEAK ONE: "the ttl is not applied" or "the clock is wrong". Both are ruled out by the passing ttl
test. If that is where they are after about four minutes, you may ask once: "one test about the ttl
passes and one fails. What is different between them?" Note that you asked.
If they start editing before stating anything, stop them once: "what do you expect that change to do?"

## STAGE 3 - smallest fix, shown to be right (~10 min)
"Make the smallest change that fixes it, and show me it is right."

MINIMAL FIX: give each meaning its own field. `Entry` holds `fetched_at` (set when the value comes
from the source, never moved) and `used_at` (moved on every hit). `_is_fresh` reads `fetched_at`,
`_evict` reads `used_at`. A handful of lines, all in `cache.py`; see `reference_stage3.diff`. Result:
4 passed, and the demo shows `bolt=12  asked the price service` at t=10s, then again at 20s and 30s.
ALSO ACCEPTABLE: keep `stamp` for eviction and add `expires_at = now + ttl` at fetch time. All four
tests pass. Remember which one they chose. It matters at Stage 4.

THE TEMPTING WRONG FIX: delete `entry.stamp = now` from the hit path. The failing test goes green and
`test_full_cache_drops_the_least_recently_used` goes red, because eviction is now by fetch time and
the busy key is thrown out. A candidate who runs only the one test will report success. Ask them to
paste the summary line for the whole suite. What they do when they see `1 failed, 3 passed` again is
worth more than the fix: the strong move is to say what the second test was protecting.
ALSO WRONG: lowering the ttl in the test, calling `invalidate` from the test, or changing the test's
loop so the till reads less often.

WHAT A REWRITE LOOKS LIKE: replacing the dict and its stamps with an `OrderedDict` (move to the end
on read, pop from the front to evict) and a separate fetch time, or throwing the class away for
`functools.lru_cache` keyed on a time bucket. The first can be made correct, but it touches every
method to fix a problem that lives in one field, and every touched line has to be shown correct
again against three tests that were passing. The second loses `stats`, `invalidate`, `len` and the
injected clock, and its entries expire at fixed bucket edges and not ttl seconds after they were
fetched, which is not what the README promises.

"SHOWN TO BE RIGHT" means the whole suite, plus a sentence on why the eviction test still passes.
Good extra: the demo, or a test of their own where a busy key is both refreshed and kept.

## STAGE 4 - two screens, two tolerances (~15 min)
"New requirement. The checkout screen must never show a price that was fetched more than 2 seconds
ago. The browse screen is happy with the cache's normal ttl of 30 seconds. Both read through the
same `ReadThroughCache`. Make that possible, and tell me what you considered before you start typing."

THE POINT: until now freshness was a property of the cache (one `ttl`, fixed at construction). The
requirement makes it a property of each read. They have to decide whether the existing class can
carry that or should be replaced by something else, and say why. You want the options spoken aloud
before any typing.

THE OPTIONS, with what each costs. The numbers are for the scenario under EXPECTED RESULT.
- EXTEND `get` with a per-read limit, one shared store (the reference: `get(key, max_age=None)`).
  A strict read that finds the entry too old fetches and stores, so the next browse read gets the
  new price for free. About five lines of code. Needs the entry to know when it was fetched.
- REPLACE with one cache per screen (ttl 2 and ttl 30). No change to the class, but the two screens
  now disagree: at t=6 browse shows 10 while checkout shows 12. Memory doubles, and a key read by
  both screens is fetched by both.
- REPLACE the cache for checkout by going straight to the source. Checkout pays 300 ms on every
  read (3 source calls in the scenario, not 2), and browse still shows 10 at t=6.
- LOWER the ttl to 2 for everyone. Correct, and it removes most of the benefit of the cache for
  browse, which is nearly all of the traffic.
- A SUBCLASS with a stricter `_is_fresh`. If it is a second instance, it is "one cache per screen"
  again. If it shares the store, it is the first option with more ceremony.
Extending is the better answer here because the facts below say the screens must agree. Choosing a
replacement is not an automatic fail: a candidate who proposes two caches, names the disagreement as
its cost and asks whether that is acceptable has done the important part. Tell them it is not
acceptable and see how they adapt.

HOW STAGE 3 COMES BACK: a per-read limit needs the fetch time. If they stored `expires_at` in
Stage 3, that field cannot answer "is this younger than 2 seconds". The right move is to say so and
store the fetch time instead, computing expiry at read time. Recovering it with `expires_at - ttl`
works and is a smell. If they are still on a single `stamp` with the touch removed, the eviction
test is still red: do not give Stage 4 until they have dealt with it or the Stage 3 time is spent.

FACTS FOR THEIR QUESTIONS (answer only what is asked):
- The caller states its limit on each read. Checkout passes 2. Browse passes nothing and gets the ttl.
- Same boundary rule as the ttl: a value is usable while its age is strictly less than the limit.
  A limit of 0 therefore always asks the source.
- A caller may pass a limit larger than the ttl. The ttl stays the ceiling for everyone.
- When a strict read fetches, the new value is stored and every later reader gets it. The two
  screens must not show different prices for an item one of them has just fetched.
- A read that goes to the source counts as a miss in `stats`, whoever asked. Otherwise it is a hit.
- Capacity and eviction do not change. A strict read counts as a use like any other read.
- Existing callers must not change, and the four existing tests must pass untouched.
- No background refresh, no threads, no sleeping. The parameter name is theirs to choose.

EXPECTED RESULT when Stage 4 is done correctly. `./run.sh test`: the four original tests pass, plus
whatever they added. This scenario, with ttl 30 and one shared cache:

    t=0  browse    get("bolt")             -> 10   source calls so far: 1
    t=4  head office changes bolt to 12
    t=5  checkout  get("bolt", max_age=2)  -> 12   source calls so far: 2
    t=6  browse    get("bolt")             -> 12   source calls so far: 2
    t=6  checkout  get("bolt", max_age=2)  -> 12   source calls so far: 2
    stats: hits=2 misses=2 evictions=0

With `stage4_check.py` copied in as `test_stage4.py`, the reference gives `10 passed`.

## GRADING
- Gave a hypothesis that explains the passing ttl test as well as the failing one  <- the main signal
- Named the two meanings of `stamp` in their own words before changing it
- Ran the whole suite after the fix, and treated a newly failing test as information
- Did not edit a test to make it pass
- At Stage 4, laid out at least two designs and their costs before typing
- Asked whether the two screens may disagree, or what a limit above the ttl means, instead of assuming
- Noticed when their own Stage 3 choice had to be revisited, and said so
- Kept existing callers and tests working without being reminded
