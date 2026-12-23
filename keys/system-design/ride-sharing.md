# INTERVIEWER KEY: ride hailing (system design, 45 min)

Sealed. Read privately before the round. Level: stretch, the hardest in the set. Prep sources list it for
mid-level and above. Run it only when the user wants a reach. At the new-graduate bar a clear ride
lifecycle, a separate fast store for locations and a correct answer to "one driver, two riders" is strong.

## READ THIS OUT, THEN STOP TALKING
> Design the backend for a ride-hailing app: a rider requests a ride from their location and is matched
> with a nearby driver.

## ANSWERS - only if asked
**How many rides?** 1 million a day.
**How many drivers?** 200,000 online at peak.
**How do we know where drivers are?** The driver app sends its location every 5 seconds.
**How fast must matching be?** The first offer should reach a driver within a couple of seconds. The rider
should have a confirmed driver within about 30 seconds.
**How is a driver chosen?** The nearest available driver is offered the ride and has 15 seconds to accept.
If they decline or do not answer, offer the next nearest.
**Can a driver be offered two rides at once?** Never.
**How near is "nearby"?** Start with 3 km and widen if nobody is found.
**One city?** Start with one. (Later: "now 50 cities".)
**Pricing, payment, route planning, arrival-time estimates, maps?** Out of scope. Straight-line distance is
fine for choosing a driver.
**Does the rider see the driver moving on a map?** Yes, after the match. Updates every few seconds are enough.
**Do we keep ride history?** Yes, every ride. We do not need every location point forever.

## NUMBERS a reasonable estimate lands near
- Location updates: 200,000 drivers / 5 seconds = 40,000 writes a second.
- Ride requests: 1 million / 86,400 = about 12 a second on average. Peak at 5 times: about 60 a second.
- Location data rate: 40,000 x about 100 bytes = 4 MB a second = about 350 GB a day if every point were
  kept. Do not keep them all in the main database.
- Latest location for every driver: 200,000 x 100 bytes = 20 MB. Tiny. The difficulty is the write rate
  and the "who is near this point" question, not the size.
- Ride records: 1 million a day x about 1 KB = 1 GB a day.

## WHAT A STRONG NEW-GRADUATE ANSWER COVERS, step by step
1. **Requirements:** drivers report location; rider requests a ride; system offers it to nearby available
   drivers one at a time; exactly one driver per ride and one ride per driver; both sides see status.
2. **Numbers:** 40,000 location writes a second against 12 ride requests a second. The two workloads are
   completely different, which drives the design.
3. **Interface:** driver: update location, go online or offline, accept or decline an offer. Rider:
   request a ride (pickup, destination), get ride status, cancel.
4. **Data:** riders; drivers (id, status: offline, available, offered, on a ride); rides (id, rider, driver,
   pickup, destination, status, times). The ride is a state machine: requested, offered, accepted, in
   progress, completed or cancelled.
5. **Two stores:** ride and account data in a relational database, because one-driver-one-ride must be
   correct. Latest driver locations in an in-memory store, because 40,000 writes a second of data that is
   stale in five seconds should not hit a durable database.
6. **Finding nearby drivers:** scanning 200,000 rows and computing distance for each request is wasteful.
   Divide the map into grid cells (or use a location hash that does the same); keep the set of drivers in
   each cell; to search, look in the rider's cell and its neighbors. Naming a specific scheme is a plus,
   not a requirement.
7. **High-level design:** load balancer; a location service writing to the in-memory store; a ride
   service owning the ride records; a matching step that queries nearby available drivers, picks the
   nearest and sends an offer; a persistent connection or push channel to the driver app.
8. **Never two rides for one driver:** changing the driver from "available" to "offered" is a single
   conditional update that succeeds only if the status is still "available". The loser of a race moves on
   to the next driver.
9. **Timeouts:** an offer expires after 15 seconds; the driver goes back to "available" and the ride goes
   to the next candidate. The expiry must happen even if the matching server that made the offer has died.

## DEEP DIVES - pick one or two
**Nearby search.** "A rider requests at this point. Show me how you find the five nearest available drivers
without looking at all 200,000." Then: "The nearest driver is 50 meters away but across a cell border. Do
you find them?" Then: "How big is a cell, and what happens downtown at rush hour compared with the suburbs
at 3 a.m.?"

**One driver, two riders.** "Two riders 100 meters apart request at the same instant, and the same driver
is nearest to both. Walk me through both requests." Then: "The driver's phone loses signal just after the
offer is sent. What state is everything in after 15 seconds? After the matching server restarts?"

**40,000 writes a second.** "Where does each location update go, and what happens to the previous one?"
Then: "The in-memory store restarts and is empty. How bad is that, and how long until it is right again?"
(About five seconds: every driver reports again. This is why it need not be durable.) Then: "The rider
wants to watch the car approach. How does that location get to the rider's phone?"

**Change of requirements: many cities.** Say at about minute 32: "Now it is 50 cities." Watch whether they
see that a rider in one city never needs drivers in another, so location data and matching split cleanly
by city or region.

## MISTAKES JUNIORS USUALLY MAKE HERE
- Writing every location update to the main database.
- "Query drivers where distance is under 3 km" with no thought about how that query runs.
- Offering the ride to several drivers and accepting whoever answers, with no rule for the second acceptance.
- Checking that the driver is available and then assigning, as two steps.
- No ride statuses, so cancel and timeout have nowhere to live.
- Spending the round on pricing, payments or routes that were out of scope (or never asking what is).

## PASS vs STRONG PASS at this level
- **Pass:** a ride lifecycle with statuses, locations kept apart from ride records with the reason, some
  spatial grouping for the nearby search, and a single conditional update to claim a driver.
- **Strong pass:** also handles the cell-border case, offer timeouts that survive a server failure, and
  explains why losing the location store is cheap; absorbs many cities by partitioning on city.

## DEBRIEF CHECKLIST
- [ ] asked what is out of scope
- [ ] asked how a driver is chosen and how long they have
- [ ] estimated location writes against ride requests
- [ ] interface for driver and rider
- [ ] ride modeled with explicit statuses
- [ ] locations in a fast store, separate from ride records
- [ ] nearby search without scanning every driver
- [ ] neighboring cells checked
- [ ] atomic claim of a driver; race explained
- [ ] offer timeout and what resets
- [ ] how offers and locations reach the phones
- [ ] absorbed many cities (if injected)
