# INTERVIEWER KEY: rate limiter (system design, 35 min)

Sealed. Read privately before the round. Level: core. Small surface, but the shared-state question is a
real distributed-systems problem, so it separates candidates quickly.

## READ THIS OUT, THEN STOP TALKING
> Design a rate limiter for a public API: it should stop any one client from sending more than an allowed
> number of requests in a period of time.

## ANSWERS - only if asked
**What identifies a client?** An API key sent with every request.
**What is the limit?** 100 requests a minute per key. The same for everyone to start with.
**How many clients?** 10 million keys exist. About 1 million are active on a given day.
**How much traffic?** 50,000 requests a second on average across all clients, 100,000 at peak.
**Where does the API run?** 20 gateway servers behind a load balancer. A client's requests can land on any
of them.
**What happens to a rejected request?** The client gets an error and should be told when to try again.
**How exact must it be?** Letting a few percent over the limit through is acceptable. Blocking a client that
is under the limit is not.
**How much delay may the check add?** Under 5 ms per request.
**If the limiter itself breaks?** Ask what they would do. The business answer: keep the API up and let
traffic through.

## NUMBERS a reasonable estimate lands near
- State: 1 million active keys x about 100 bytes (key, count, timestamp) = about 100 MB. All 10 million
  would be about 1 GB. It fits in memory on one machine. Size is not the problem.
- Operations: every API request is one check and update, so 50,000 a second on average and 100,000 at
  peak against the counter store. That is around the most a single in-memory store instance handles, so
  the store needs partitioning by key or the servers need to batch.
- Per-client rate: 100 a minute is under 2 a second.

## WHAT A STRONG NEW-GRADUATE ANSWER COVERS, step by step
1. **Requirements:** where the limiter sits (in the gateway, before the real work), what it counts by,
   what the limit is, what the client sees on rejection.
2. **The response:** HTTP 429 with a header saying when to retry.
3. **An algorithm, chosen from at least two:**
   - fixed window counter: one counter per key per minute; cheap; a client can send a burst at the end of
     one window and the start of the next and get nearly twice the limit through;
   - sliding window log: keep a timestamp per request; exact; memory grows with the limit;
   - sliding window counter: blend the current and previous window counts; small and nearly exact;
   - token bucket: tokens refill at a steady rate up to a cap; allows short bursts; two numbers per key.
4. **Where the count lives.** A counter in each gateway server's memory is wrong with 20 servers: each
   sees a twentieth of the traffic, so the real limit becomes up to 20 times higher. The count goes in a
   shared in-memory store.
5. **Atomic update.** Two servers reading the count, each seeing 99, and both allowing is a race. The
   increment and the check must be one atomic operation in the store, with an expiry on the key.
6. **High-level design:** client, load balancer, gateway with the limiter check, shared counter store,
   then the API servers.
7. **Failure:** a short timeout on the store call; if it fails, allow the request and raise an alarm.
8. **Scale:** partition the counter store by API key; mention that expiry keeps memory bounded.

## DEEP DIVES - pick one (two if there is time)
**The algorithm's weakness.** For a fixed window: "The limit is 100 a minute. Can a client get 200 through
in two seconds?" Then: "How would you fix that, and what does the fix cost in memory?" For a token bucket:
"What two numbers do you store per client, and how do you refill without a background job?" (Compute the
refill from the time since the last request.)

**The race.** "Two gateway servers get a request from the same client at the same instant, and the count is
99. Walk me through what each does." Then: "What does the store need to offer for that to be safe?"

**Latency and the store.** "Every request now makes a network call before doing any work. The store is in
one region and a quarter of the gateways are in another. What do you do?" (A store per region, accepting
that the limit is per region; or count locally and sync every second or so, accepting some overshoot. Tie
it back to "a few percent over is fine".)

**Different limits.** "Paying customers should get 1,000 a minute, and one expensive endpoint should be
limited separately. What changes?" (The limit comes from a small config lookup keyed by plan and endpoint;
the counter key includes the endpoint. The algorithm does not change.)

## MISTAKES JUNIORS USUALLY MAKE HERE
- Describing one algorithm in detail and never asking where the limiter runs or how many servers there are.
- Keeping the counter in each server's memory.
- Read, compare, then write as three steps, with no mention of the race.
- Blocking all traffic when the counter store is down, without asking what the business wants.
- No mention of what the rejected client receives.
- Reaching for a database on disk for the counters.

## PASS vs STRONG PASS at this level
- **Pass:** a correct algorithm with its weakness stated, a shared store, HTTP 429, and a sensible answer on
  what happens when the store fails.
- **Strong pass:** also compares two algorithms, raises the multi-server race and atomicity unprompted, and
  connects the accuracy requirement to a concrete design choice (for example local counting with sync).

## DEBRIEF CHECKLIST
- [ ] asked what identifies a client and what the limit is
- [ ] asked where it runs and how many servers there are
- [ ] chose an algorithm and stated its weakness
- [ ] compared it with at least one other
- [ ] rejected requests get 429 and a retry time
- [ ] count kept in a shared store, with the reason
- [ ] atomic check-and-increment, race named
- [ ] expiry on counters
- [ ] behavior when the store is down
- [ ] estimated state size or operation rate
