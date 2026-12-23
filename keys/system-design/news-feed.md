# INTERVIEWER KEY: news feed (system design, 45 min)

Sealed. Read privately before the round. Level: stretch. A staple for experienced candidates; prep sources
place it at mid level. At the new-graduate bar, reaching the precomputed feed with its cost stated is a
good result. The celebrity case is the strong-pass material.

## READ THIS OUT, THEN STOP TALKING
> Design the home feed for a social network: users follow other users, post short text updates, and see
> a feed of recent posts from the people they follow.

## ANSWERS - only if asked
**How many users?** 100 million daily active users.
**How often do they post?** 50 million posts a day in total: on average one post per user every two days.
**How often do they read?** Each user opens the feed about 10 times a day.
**How many people does a user follow?** About 200 on average.
**Any very large accounts?** Yes. A few accounts have more than 10 million followers.
**What is a post?** Text up to 280 characters, about 1 KB stored with its details. No images or video.
**How is the feed ordered?** Newest first. No ranking.
**How quickly must a new post appear in followers' feeds?** Within a few seconds is good. Up to a minute
is acceptable.
**How fast must the feed load?** Under 200 ms on the server.
**How many posts in a feed?** Show 20 at a time; people rarely scroll past a few hundred.
**Likes, comments, search, notifications?** Out of scope.

## NUMBERS a reasonable estimate lands near
- Posts: 50 million / 86,400 = about 600 a second.
- Feed reads: 100 million x 10 = 1 billion a day = about 11,600 a second. About 20 reads per write.
- Post storage: 50 million x 1 KB = 50 GB a day = about 18 TB a year.
- Delivering each post to its followers at write time: 50 million x 200 = 10 billion feed insertions a
  day = about 116,000 a second.
- Stored feeds: 500 post ids x 8 bytes = 4 KB per user; x 100 million users = 400 GB of ids.
- One post from an account with 10 million followers is 10 million insertions.

## WHAT A STRONG NEW-GRADUATE ANSWER COVERS, step by step
1. **Requirements:** post, follow, read the feed newest first; feed loads fast; slightly stale is fine.
2. **Numbers:** about 600 posts and 11,600 feed reads a second; reads dominate.
3. **Interface:** `POST /posts`; `POST /follows` and its delete; `GET /feed` with a cursor and a limit.
4. **Data:** users; follows (follower, followed), indexed both ways; posts (id, author, text, time),
   indexed by author and time.
5. **The simple design first:** on a feed read, look up the 200 accounts followed, fetch each one's recent
   posts, merge and sort, return 20. States that this works and is correct.
6. **Why it is too slow here:** every one of 11,600 reads a second fans out into about 200 lookups.
7. **Precompute:** keep a ready-made list of post ids for each user. When someone posts, add the post id to
   each follower's list. A feed read becomes one lookup plus fetching the 20 posts.
8. **The cost of that:** each post is written about 200 times (116,000 insertions a second), done in the
   background by workers reading from a queue so the post request returns at once. Feeds lag by a few
   seconds, which the requirements allow.
9. **Where the lists live:** an in-memory store, a few hundred ids per user, with posts themselves cached
   separately and stored in a database partitioned by author or post id.
10. **Paging:** by cursor (the last post id seen), not by page number, because new posts keep arriving
    at the top.

## DEEP DIVES - pick one or two
**The large account.** "An account with 10 million followers posts. What does your system do?" Then: "How
long does that take, and what happens to everyone else's posts meanwhile?" Then: "What could you do
differently for that one kind of account?" (Do not deliver its posts at write time. Fetch them at read
time and merge them into the precomputed list. Most users follow only a few such accounts.)

**Feed storage.** "How much memory do the stored feeds take? Do you keep one for all 100 million users?"
Then: "Someone has not opened the app for six months. Should their list be updated 200 times a day?" Then:
"They come back. What do they see, and how is it built?" (Drop lists for inactive users; rebuild on return
with the simple read-time design.)

**Paging.** "A user loads the first 20 posts, 5 new ones arrive, and they scroll. With page numbers, what
do they see?" Then: "What does the client send instead?"

**Unfollow and delete.** "A user unfollows someone. Their posts are still in the stored list. Now what?"
Then: "And a deleted post?" (Filter at read time; cleaning the lists eagerly is rarely worth it.)

## MISTAKES JUNIORS USUALLY MAKE HERE
- Opening with the precomputed design from memory and being unable to say what problem it solves.
- No simple design at all, so there is nothing correct to fall back on.
- Delivering to followers inside the post request.
- Storing whole posts, not ids, in every follower's list.
- Never noticing that follower counts are wildly uneven.
- Page numbers for a list that changes at the top.

## PASS vs STRONG PASS at this level
- **Pass:** the data model, the simple read-time design, a clear statement of why it is slow at this
  scale, and a precomputed feed filled in the background with its write cost acknowledged.
- **Strong pass:** also finds the large-account problem before being asked or solves it cleanly when
  asked, sizes the stored feeds, and handles inactive users or cursor paging.

## DEBRIEF CHECKLIST
- [ ] asked about users, posting rate, read rate and follow counts
- [ ] estimated post and feed-read rates
- [ ] interface with a paged feed
- [ ] follows and posts modeled with the right indexes
- [ ] gave the simple read-time design first
- [ ] explained with numbers why it is slow
- [ ] precomputed per-user feed of ids
- [ ] delivery done in the background through a queue
- [ ] stated the write cost and the delay
- [ ] handled or reasoned about very large accounts
- [ ] cursor paging
- [ ] sized the stored feeds
