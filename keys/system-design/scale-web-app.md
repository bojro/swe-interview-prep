# INTERVIEWER KEY: grow a web app from one server (system design, 35 min)

Sealed. Read privately before the round. Level: core. A good first problem: it uses most of the
building blocks at low depth, and the test is whether each step is driven by a stated problem.

## READ THIS OUT, THEN STOP TALKING
> A web application runs on one server, with its database on the same machine. Walk me through how you
> would change the design as it grows from a thousand daily users to a million.

## ANSWERS - only if asked
**What is the app?** A recipe-sharing site. People browse and search recipes; some post recipes with photos.
**Reads against writes?** About 50 reads for every write.
**How active is a user?** About 20 requests a day each.
**How much data?** At a million daily users: about 5 million recipes, roughly 5 KB of text each. About
10,000 new recipes a day, two photos each, 500 KB a photo.
**Where are the users?** One country at first. By the end, a quarter are overseas.
**How is login handled today?** Sessions are kept in the web server's memory.
**How much downtime is acceptable?** At a thousand users, a few minutes now and then is fine. At a million,
no single machine failing should take the site down.
**Team and budget?** Four engineers. They prefer the simplest thing that works.
**Anything slow today?** Uploading a photo: the server resizes it during the request, which takes a few seconds.

If they never ask about scale, do not volunteer it. Use the numbers in your deep-dive questions and mark
the scoping line down.

## NUMBERS a reasonable estimate lands near
- 1,000 users x 20 = 20,000 requests a day = about 0.2 a second. One server is far more than enough.
- 1,000,000 users x 20 = 20 million requests a day = about 230 a second on average. With a peak of
  5 times the average, about 1,200 a second.
- Writes at 50:1: about 5 a second on average.
- Recipe text: 5 million x 5 KB = 25 GB. Fits on one database machine many times over.
- Photos: 10,000 recipes x 2 x 500 KB = 10 GB a day = about 3.7 TB a year. Does not belong in the database.
- App servers at peak: at a few hundred requests a second each, 1,200 a second needs roughly 3 to 6
  servers including headroom for one failing.

## WHAT A STRONG NEW-GRADUATE ANSWER COVERS, in order
1. Asks what the app does, the read to write ratio and the data size before changing anything.
2. Says the single server is fine at a thousand users and names what is wrong with it anyway: one
   failure loses everything, and the web process and database compete for the same memory and disk.
3. Moves the database to its own machine. Adds backups.
4. Adds a second and third application server behind a load balancer. Notices that in-memory sessions
   break this, and moves sessions to a shared store or to a signed token the client holds.
5. Database read load: adds read replicas and sends reads to them, with the 50:1 ratio as the reason.
   Names replica lag. A replica also gives a machine to promote if the primary dies.
6. Adds a cache for hot reads (popular recipes, search results) with an expiry time, and says what
   happens on edit.
7. Moves photos to object storage with a CDN in front, more so once a quarter of users are overseas.
8. Moves photo resizing to a queue and workers so the upload request returns quickly.
9. Says partitioning the database is not needed: 25 GB and 5 writes a second sit comfortably on one primary.
10. Names what is still a single point of failure (the primary database for writes, the load balancer)
    and one way to reduce each. Mentions monitoring so they know which stage they are in.

The order of steps 5 to 8 may vary. What matters is that each has a reason tied to a number or a failure.

## DEEP DIVES - pick one (two if there is time)
**Sessions.** "You added a second server. A user logs in and the next click asks them to log in again.
Why?" Then: "What are the options, and what does each cost?" (Sticky routing: simple, loses sessions when a
server dies. Shared session store: one more thing to run. Signed token: nothing to store, hard to revoke.)

**Replica lag.** "A user posts a recipe, is sent to its page, and gets 'not found'. What happened?" Then:
"How would you fix it for that user without sending all reads to the primary?" (Read your own writes from
the primary for a short time, or read that one page from the primary.)

**Cache on edit.** "The author fixes a typo and still sees the old text. Where is the old copy?" Then:
"Delete the cache entry on write, or wait for expiry? What breaks with each?"

**Do you need to shard?** "A teammate says we should shard the database now to be ready. What do you say?"
(No: 25 GB, 5 writes a second. Sharding costs cross-shard queries and migrations. Say what number would
change the answer.)

## MISTAKES JUNIORS USUALLY MAKE HERE
- Jumping straight to the final picture with every component, with no stages and no reasons.
- Sharding or microservices in the first five minutes.
- Adding a load balancer without noticing the in-memory sessions.
- Putting photos in the database, or never mentioning them.
- "Add a cache" with no statement of what is cached, for how long, or what happens on a write.
- Never doing the arithmetic, so nothing shows that one database is enough.

## PASS vs STRONG PASS at this level
- **Pass:** a staged path that ends with a load balancer, several stateless servers, a separate database
  with replicas, a cache and object storage for photos, each with a one-line reason; answers one deep dive
  with help.
- **Strong pass:** all of that, plus catches the session problem and replica lag unprompted, uses numbers
  to refuse sharding, and names the remaining single points of failure.

## DEBRIEF CHECKLIST
- [ ] asked about the workload before designing
- [ ] produced request-rate and data-size numbers, or reasoned from the ones given
- [ ] each stage named the problem it solves
- [ ] separated the database, then added servers behind a load balancer
- [ ] handled sessions when going to more than one server
- [ ] replicas for read load and failover, lag named
- [ ] cache with what, how long and invalidation
- [ ] photos to object storage and a CDN
- [ ] slow work to a queue
- [ ] said sharding was not needed and why
- [ ] named a remaining single point of failure
