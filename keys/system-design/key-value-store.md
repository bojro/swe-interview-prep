# INTERVIEWER KEY: key-value store (system design, 45 min)

Sealed. Read privately before the round. Level: core, at the hard end. Entry-level lists include a
key-value store or cache. Run it in two acts: one machine first, then many. Do not announce the second act; it is the change you inject.

## READ THIS OUT, THEN STOP TALKING
> Design a key-value store service: clients put, get and delete values by key, and it must not lose data
> when a machine restarts.

## ANSWERS - only if asked
**How big are keys and values?** Keys up to 256 bytes. Values up to 10 KB, about 1 KB on average.
**How many keys?** 100 million to start.
**How much traffic?** 10,000 gets and 1,000 puts a second.
**How fast?** A get should finish within 10 ms nearly always.
**What exactly must survive a restart?** Any put the service has confirmed to the client.
**One machine or several?** Start with one. (Second act, at about minute 22: "It has grown to a billion
keys, and losing one machine must not lose data or take the service down.")
**After I put a value, will a get see it?** The same client should. Say what that costs you.
**Range scans, queries by value, transactions across keys?** No. Single-key operations only.
**Can I use an existing database underneath?** No. You are designing the store itself.

## NUMBERS a reasonable estimate lands near
- Data: 100 million x 1 KB = 100 GB. It fits on one machine's disk, and in memory only on a large
  machine. Keys alone (100 million x up to 256 bytes) are at most about 26 GB.
- Write volume: 1,000 puts a second x 1 KB = 1 MB a second = about 86 GB a day appended to a log. The log
  outgrows the 100 GB dataset in just over a day, so it must be compacted.
- Second act: 1 billion x 1 KB = 1 TB. At about 100 GB per machine that is 10 partitions; with three
  copies of each, 30 machines.

## WHAT A STRONG NEW-GRADUATE ANSWER COVERS, step by step
**Act one: a single machine**
1. **Requirements:** put, get, delete; confirmed writes survive a restart; 10 ms gets.
2. **Interface:** `put(key, value)`, `get(key)`, `delete(key)`, as HTTP or RPC. Delete of a missing key is
   not an error.
3. **In memory:** a hash map from key to value (or to the value's position on disk) gives fast gets.
4. **Durability:** memory is lost on restart, so every put is appended to a log file on disk before it is
   confirmed. On restart, replay the log to rebuild the map.
5. **What "on disk" means:** the write must be forced to the disk, not left in the operating system's
   buffer, before confirming. Forcing every write is slow; batching several writes into one force trades a
   little latency for much more throughput.
6. **The log grows forever:** take a snapshot of the map periodically and discard the log before it, or
   rewrite the log keeping only the latest value per key. Deletes are recorded as markers until then.
7. **Data bigger than memory:** keep only keys and file positions in memory, values on disk.

**Act two: many machines**
8. **Partitioning:** hash the key to choose a machine. Says what goes wrong with "hash modulo number of
   machines" when a machine is added (nearly every key moves). Naming consistent hashing is a plus, not
   a requirement; describing the problem is the requirement.
9. **Replication:** each partition has a leader and two followers. The leader appends to its log and ships
   it to the followers.
10. **When to confirm a put:** after the leader alone (fast; a leader crash can lose a confirmed write),
    or after at least one follower has it (slower; survives one failure). Picks one against the
    durability requirement.
11. **Reads:** from the leader for read-your-writes, or from followers for more capacity with the risk of
    stale values.
12. **Failure:** a follower takes over when the leader dies; clients need to find the new leader.

## DEEP DIVES - pick one or two
**What "saved" means.** "The service replies OK and the machine loses power one millisecond later. Is the
value there after restart? Show me why." Then: "What does forcing every write to disk cost you at 1,000
puts a second, and what would you do about it?" Then: "With your batching, what is the worst case a client
can lose?"

**Adding a machine.** "You have 10 machines and add an eleventh. Which keys move with your scheme?" Then:
"How would you make that a small fraction?" Then: "While keys are moving, a get arrives for one of them.
What happens?"

**After a leader fails.** "The leader confirmed a put and died before any follower received it. A follower
takes over. What does the client see on the next get?" Then: "What would you change so that cannot happen,
and what does it cost on every write?"

**Compaction.** "The log is 300 GB and the live data is 100 GB. What is in the other 200 GB, and how do you
get rid of it while still serving requests?"

## MISTAKES JUNIORS USUALLY MAKE HERE
- "Use a well-known database or cache" as the answer, when the task is to design one.
- A hash map in memory with "write to disk periodically", which loses confirmed writes.
- Writing to a file without knowing that the operating system may hold the write in memory.
- Jumping to a cluster before a single machine works.
- Hash modulo N with no thought about adding machines.
- Replication described as "copies" with no statement of when a write is confirmed.

## PASS vs STRONG PASS at this level
- **Pass:** a working single-machine design with a hash map, an append-only log written before confirming
  and replay on restart; then hash partitioning and leader-follower replication with a stated rule for
  confirming writes.
- **Strong pass:** also raises forcing to disk and batching, compaction, the rebalancing problem and what
  a client sees after a leader failure, each with its cost.

## DEBRIEF CHECKLIST
- [ ] asked about sizes, rates and what durability means
- [ ] estimated dataset size and whether it fits in memory
- [ ] hash map in memory for fast reads
- [ ] append to a log before confirming a put
- [ ] replay on restart
- [ ] forced to disk; cost and batching discussed
- [ ] log growth handled by snapshot or compaction
- [ ] deletes handled
- [ ] partitioning by key hash, rebalancing cost named
- [ ] replication with a rule for when a put is confirmed
- [ ] what a reader sees after failover
- [ ] kept act one's design when act two arrived
