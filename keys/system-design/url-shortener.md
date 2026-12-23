# INTERVIEWER KEY: URL shortener (system design, 35 min)

Sealed. Read privately before the round. Level: core. The most commonly listed entry-level design problem.

## READ THIS OUT, THEN STOP TALKING
> Design a URL shortening service: a user gives it a long URL and gets back a short link that redirects
> to the original.

## ANSWERS - only if asked
**How many links?** 100 million new links a month.
**How often are they followed?** About 100 redirects for every link created.
**How long are links kept?** Five years, then they may be deleted.
**How short?** As short as is practical. Letters and digits only.
**Custom aliases?** Nice to have. Leave it out of the first design.
**Who can create links?** Logged-in users. Anyone can follow one.
**Latency?** A redirect should add under 100 ms on the server side.
**Which matters more, creating or following?** Following. A link that does not redirect is a broken
product; a failed creation can be retried.
**Analytics?** A click count per link. It may be a few minutes behind.
**Same long URL submitted twice?** Returning a new short link each time is fine.
**Record size?** Assume about 500 bytes per link with its details.

## NUMBERS a reasonable estimate lands near
- A month is about 2.6 million seconds. Writes: 100 million / 2.6 million = about 40 a second.
- Reads at 100:1: 10 billion a month = about 4,000 a second on average. Allow a few times that at peak.
- Links stored: 100 million x 12 x 5 = 6 billion.
- Storage: 6 billion x 500 bytes = 3 TB over five years.
- Code length with 62 characters: 6 characters give about 57 billion codes, 7 give about 3.5 trillion.
  Six is already over nine times the 6 billion needed; seven leaves much more room. Either is acceptable
  with the arithmetic shown.

## WHAT A STRONG NEW-GRADUATE ANSWER COVERS, step by step
1. **Requirements:** create a short link; follow it; (click count as a secondary). Reads dominate; redirects
   must be fast and available.
2. **Numbers:** about 40 writes and 4,000 reads a second; a few terabytes; code length justified.
3. **Interface:** `POST /links` with the long URL, returns the short URL. `GET /{code}` returns an HTTP
   redirect to the long URL, or 404.
4. **Data:** one table or collection keyed by code: code, long URL, owner, created time, expiry. The only
   hot query is "look up by code".
5. **Generating the code.** Should name at least two options and choose:
   - hash the long URL and keep the first characters: simple, but collisions must be detected and retried;
   - a random code with a uniqueness check on insert: simple, an extra read or a unique-key failure to handle;
   - a counter converted to base 62: unique by construction, but the codes are guessable and several
     servers need the counter handed out in ranges.
6. **High-level design:** client, load balancer, stateless application servers, database. The read path
   gets a cache in front of the database because of the 100:1 ratio.
7. **Storage choice:** the access is by one key, so a key-value store fits; a relational database with a
   primary-key index also works at 3 TB with replicas. Either passes with a reason.
8. **Redirect status:** a permanent redirect (301) lets browsers remember it and skip the service next
   time, which lowers load but hides clicks; a temporary one (302) keeps every click visible.
9. **Click counting:** not on the redirect path. Emit an event to a queue and count in the background.

## DEEP DIVES - pick one (two if there is time)
**Unique codes with several servers.** "You have ten application servers creating links at once. How do two
of them never hand out the same code?" Then, for a counter: "Where does the counter live, and what happens
when that machine is down?" (Hand each server a range of numbers.) For random or hashed codes: "What does a
collision look like in your design, and who notices?" (A unique constraint on the code; retry on failure.)

**The read path at 4,000 a second.** "Walk me through one redirect. Where does the time go?" Then: "What is
in the cache, how long does it stay, and what happens when a link is deleted?" Then: "One link goes viral
and takes half the traffic. Does anything break?" (It is one cache key; that is fine. The risk is the
moment it expires and many requests hit the database together.)

**Counting clicks.** "The product team wants click counts. Where does the count get updated?" If they
update the row during the redirect: "What did that just do to your 4,000 reads a second?" (Turned each read
into a write.) Then: "And with a 301?"

**Abuse.** "Someone scripts a million link creations pointing at a scam site. What do you have in place?"
(Rate limit creation per user; a way to disable a code.)

## MISTAKES JUNIORS USUALLY MAKE HERE
- Using a hash such as MD5 and truncating it with no mention of collisions.
- Designing the write path in detail and treating the redirect as an afterthought, when it is 99 percent
  of the traffic.
- No arithmetic for the code length.
- Sharding by default without checking that 3 TB needs it.
- Counting clicks inside the redirect request.
- Never saying which HTTP status the redirect uses.

## PASS vs STRONG PASS at this level
- **Pass:** both endpoints, a keyed data model, one workable code scheme with its weakness named, a cache on
  the read path, and a reasoned storage choice.
- **Strong pass:** also compares code schemes and handles the multi-server case, raises 301 against 302
  or the counting problem unprompted, and backs the code length and storage with numbers.

## DEBRIEF CHECKLIST
- [ ] asked about volume and the read to write ratio
- [ ] estimated reads per second and total links
- [ ] justified the code length
- [ ] wrote both endpoints, with the redirect as an HTTP redirect
- [ ] data model keyed by code
- [ ] a code-generation scheme with its weakness named
- [ ] uniqueness across several servers addressed
- [ ] cache on the read path, with expiry
- [ ] storage choice with a reason
- [ ] click counting off the redirect path
