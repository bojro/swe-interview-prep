# INTERVIEWER KEY: file storage and sync (system design, 45 min)

Sealed. Read privately before the round. Level: stretch. Prep sources place it among the harder problems.
At the new-graduate bar the essential move is separating file bytes from file records; resumable uploads
and sync are the strong-pass material.

## READ THIS OUT, THEN STOP TALKING
> Design a file storage service like a cloud drive: users upload files from one device and can download
> them from any of their devices.

## ANSWERS - only if asked
**How many users?** 50 million registered, 10 million active on a given day.
**How many files?** Each active user uploads about 2 files a day.
**How big?** About 1 MB on average (documents and photos). The largest allowed is 5 GB.
**Downloads?** About three downloads for every upload.
**How soon should a new file show up on my other devices?** Within about a minute.
**Can a file ever be lost?** No. Once the upload is confirmed, it must never be lost.
**Must the file list be accurate?** Yes. If an upload was confirmed it appears in the list; a file in the
list must be downloadable.
**Folders?** A simple folder path per file is enough.
**Sharing with other people?** Not in the first design. (You add link sharing later as a change.)
**Old versions of a file? Two devices editing the same file?** Out of scope. The last upload wins.
**Storage limit per user?** 15 GB. Enforce it.
**Connections?** Many users are on phones with unreliable connections.

## NUMBERS a reasonable estimate lands near
- Uploads: 10 million x 2 = 20 million a day = about 230 a second.
- Downloads: 60 million a day = about 700 a second.
- Bytes in: 20 million x 1 MB = 20 TB a day = about 7 PB a year, before keeping extra copies.
- Upload bandwidth: 230 a second x 1 MB = 230 MB a second, a little under 2 gigabits a second on average.
- File records: 20 million a day x about 500 bytes = 10 GB a day = about 3.7 TB a year.
- A 5 GB file in 5 MB pieces is about 1,000 pieces.

## WHAT A STRONG NEW-GRADUATE ANSWER COVERS, step by step
1. **Requirements:** upload, download from any device, list files, new files appear on other devices
   within a minute, nothing confirmed is ever lost, quota.
2. **Numbers:** about 230 uploads a second and 20 TB a day. The bytes are the load, not the request count.
3. **The key split:** file bytes go to object storage; a database holds a record per file (id, owner, path,
   size, content hash, status, storage location, times). Says why: databases are poor at large blobs, and
   the two have different size and access patterns.
4. **Interface:** start an upload (name, size) and get back where to send the bytes; confirm an upload;
   list files in a folder; get a download link for a file; list changes since a given point.
5. **Upload path:** the client asks the API to start an upload and receives a short-lived signed URL; the
   client sends the bytes straight to object storage; the client (or a storage event) tells the API it
   finished; the record moves from "pending" to "complete". The bytes do not pass through the
   application servers, and the answer says why (2 gigabits a second would occupy them).
6. **Download path:** the API checks ownership and returns a short-lived signed link to object storage or
   a CDN.
7. **Large files:** split into pieces of a few megabytes, upload pieces independently with a checksum
   each, retry only the failed pieces, then ask storage to assemble them.
8. **Other devices:** each device asks "what changed since my last cursor" every so often, or holds a
   connection open to be told. Polling every 30 seconds meets the one-minute target.
9. **Durability:** object storage keeps several copies in different places; the record database is
   replicated. Quota is checked when the upload starts and enforced when it is confirmed.

## DEEP DIVES - pick one or two
**A 5 GB upload on a train.** "The connection drops at 4 GB. What happens in your design?" Then: "How does
the client know which pieces the server already has after the app restarts?" Then: "How do you know a
piece was not corrupted on the way?" (Ask the server for the list of received pieces; a checksum per piece.)

**The record and the bytes disagree.** "The bytes arrive in storage and the phone dies before confirming.
What does the user see? What is left behind?" Then: "And the reverse: could the list show a file whose
bytes are not there?" (The record stays "pending" and is hidden from the list; a background job removes
pending records and orphaned bytes after a day. Mark complete only after storage confirms the bytes.)

**Telling other devices.** "Polling every 30 seconds from 10 million devices: how many requests a second is
that, and is it acceptable?" (About 330,000 a second if every device polled all day; far fewer in practice
because only open apps poll. Compare with holding a connection open.) Then: "What does the 'changes since'
request look like in the database?"

**Change of requirements: sharing.** Say at about minute 32: "Users want to share a file with a link that
anyone can open." Watch for a share record (file, token, expiry) checked by the download path, with nothing
else redrawn, and for whether they think about revoking a link.

## MISTAKES JUNIORS USUALLY MAKE HERE
- File contents stored in the database.
- Every byte routed through the application servers.
- One request for a 5 GB upload, with no plan for failure.
- No status on the file record, so half-finished uploads appear in the list.
- Sync ignored: "the other device just refreshes".
- Treating it as a purely read-heavy system and adding a cache as the main idea.

## PASS vs STRONG PASS at this level
- **Pass:** bytes in object storage and records in a database, with reasons; direct upload and download by
  signed link; a workable way for other devices to learn about changes.
- **Strong pass:** also designs pieces with resume and checksums, handles the half-finished upload with a
  status and cleanup, and absorbs sharing as one new record and one check.

## DEBRIEF CHECKLIST
- [ ] asked about file sizes, counts and connection quality
- [ ] estimated bytes per day, not just requests
- [ ] separated bytes from records, with the reason
- [ ] upload goes straight to object storage
- [ ] download by short-lived link with an ownership check
- [ ] large files uploaded in pieces with resume
- [ ] checksums
- [ ] record has a status; pending uploads hidden and cleaned up
- [ ] other devices learn of changes within a minute
- [ ] durability addressed for both bytes and records
- [ ] quota enforced
- [ ] absorbed sharing (if injected)
