# INTERVIEWER KEY: web crawler (system design, 45 min)

Sealed. Read privately before the round. Level: stretch. Reported widely, with follow-ups on concurrency
and politeness, but prep sources mostly file it under harder problems. At the new-graduate bar a clean
single-loop design that then scales out is enough.

## READ THIS OUT, THEN STOP TALKING
> Design a web crawler that starts from a list of seed URLs and downloads pages for a search index.

## ANSWERS - only if asked
**How many pages?** 1 billion pages a month.
**What counts as a page?** HTML only. No images, no video, and no running the page's scripts.
**How big is a page?** About 100 KB on average.
**What do we keep?** The raw HTML, for a separate indexing team to process. Building the index is not
your job.
**Can we hit a site as fast as we like?** No. Follow each site's robots.txt, and make at most one request
a second to any one host.
**The same URL found twice?** Download it once.
**The same content at two URLs?** Nice to detect; not required.
**Do pages get crawled again?** Not in the first design. (Later: "refresh every page about monthly".)
**How fresh?** This is a batch system. Nothing here is real time.
**One machine?** No. It can run on many.
**If a worker crashes?** The URLs it was working on must not be lost.

## NUMBERS a reasonable estimate lands near
- Rate: 1 billion / 2.6 million seconds in a month = about 400 pages a second.
- Storage: 1 billion x 100 KB = 100 TB a month before compression.
- Bandwidth: 400 x 100 KB = 40 MB a second, about 320 megabits a second.
- Concurrency: if a fetch takes about a second, 400 a second needs about 400 fetches in flight, for
  example 20 workers with 20 connections each.
- Seen-URL set: 1 billion URLs x about 100 bytes = 100 GB as full strings; 8 GB as 8-byte hashes.
- Politeness: at one request a second, a host with a million pages takes about 12 days. The crawl must
  be spread across many hosts at once to reach 400 a second.

## WHAT A STRONG NEW-GRADUATE ANSWER COVERS, step by step
1. **Requirements:** fetch pages, extract links, follow them, store HTML, never fetch a URL twice, be
   polite, survive worker crashes.
2. **Numbers:** about 400 pages a second and 100 TB a month.
3. **The loop:** take a URL from the frontier (the list of URLs to visit); fetch it; store the page;
   extract links; drop the ones already seen; add the rest to the frontier. Notes that this is a
   breadth-first traversal of a graph.
4. **Components:** frontier queue; fetch workers; parser; a seen-URL set; object storage for the HTML; a
   small database of URL records (URL, status, time fetched, content hash).
5. **Scaling out:** many workers pulling from a shared queue. The seen set must be shared too.
6. **Politeness:** robots.txt fetched once per host and cached. The one-request-a-second rule needs
   URLs grouped by host, so that only one worker handles a given host at a time, with a delay between
   requests.
7. **Failure:** a worker confirms a URL to the queue only after the page is stored. If it crashes, the
   queue hands the URL to another worker. That can fetch a page twice, so storing must be safe to repeat
   (store under a key derived from the URL).
8. **Traps on the web:** URL normalization, a limit on depth or pages per host, a timeout and a size cap
   per fetch, because some sites generate endless URLs.
9. **DNS:** looking up every host every time is slow; cache it.

## DEEP DIVES - pick one or two
**Politeness with many workers.** "You have 20 workers pulling from one queue. Two of them pick up URLs for
the same host in the same second. How does your design prevent that?" Then: "If one host has a million
pages queued and others have ten, what does your queue look like?" (A queue per host, or the frontier
partitioned by host so each host belongs to one worker; a scheduler that releases a host's next URL only
after its delay.)

**The seen set.** "It holds a billion URLs and every extracted link checks it. Where does it live and how
big is it?" Then: "What if you stored something smaller than the URL?" Then, if they propose a
probabilistic filter: "It sometimes says 'seen' for a URL that was not. What does that cost here, and is
that acceptable?" (A missed page now and then. Usually acceptable for a crawler; they should say so.)

**Crashes.** "A worker dies after downloading a page and before telling anyone. What happens to that URL?
What happens to its links?" Then: "So a page can be fetched twice. What makes that harmless?"

**Change of requirements: recrawl.** Say at about minute 32: "Pages should now be refreshed about once a
month, and news sites more often." Watch whether they add a next-fetch time and a priority to the URL
record and keep the loop, or start again.

## MISTAKES JUNIORS USUALLY MAKE HERE
- Describing a single-threaded script and never getting to 400 a second.
- Many workers and one queue, with politeness forgotten or handled by "sleep one second" in each worker.
- A seen set in one worker's memory.
- Storing 100 TB of HTML in a database.
- No handling of a worker crash, or confirming the URL before the page is stored.
- No limits, so the crawler disappears into a calendar page that links to tomorrow forever.

## PASS vs STRONG PASS at this level
- **Pass:** the loop stated clearly, the main components, workers on a shared queue, a shared seen set,
  HTML in object storage, and politeness addressed in principle.
- **Strong pass:** also makes per-host politeness actually work with many workers, sizes the seen set and
  weighs an approximate filter, and handles crashes with confirm-after-store and repeat-safe writes.

## DEBRIEF CHECKLIST
- [ ] asked about volume, page type and politeness rules
- [ ] estimated pages per second and storage
- [ ] stated the fetch, parse, dedupe, enqueue loop
- [ ] named it as a graph traversal and chose breadth-first
- [ ] HTML to object storage, URL records to a database
- [ ] shared seen set, with a size estimate
- [ ] workers on a queue
- [ ] per-host politeness that works with many workers
- [ ] robots.txt cached per host
- [ ] crash handling: confirm after store
- [ ] repeated fetch made harmless
- [ ] limits against endless URL spaces
