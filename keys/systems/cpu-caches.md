# INTERVIEWER KEY: CPU caches and locality (systems block, memory and CPU caches)

Sealed. Read privately before a quiz that includes `cpu-caches`. Level: core. Trading-firm interviewers
return to this block from other questions ("why is your vector faster than a list?"). Numbers within a
factor of five of those below are fine. Most x86 machines have 64-byte cache lines and 4 KB pages. Apple's
ARM machines use 16 KB pages and report 128-byte lines, although on the one measured for this key two
counters 64 bytes apart did not slow each other down. Accept 64 or 128 for the line and 4 KB or 16 KB for
the page.

## QUESTION 1
> Summing a large two-dimensional array row by row is several times faster than summing it column by column.
> Why?

**A strong answer at this level contains:**
- A two-dimensional array in C, C++ or NumPy is stored row after row in one contiguous block, so walking a
  row touches consecutive addresses.
- The cache loads memory in 64-byte lines. One miss brings in the next eight 8-byte values, so row order
  misses once per eight elements, and the hardware prefetcher sees the steady pattern and fetches ahead.
- Column order jumps a whole row's length at each step. Every access lands on a different cache line, and
  for long rows on a different page, so when the array is bigger than the cache nearly every access is a
  miss.
- Both loops do the same additions. The difference is memory access alone.

**Usual wrong or shallow answers:**
- "The compiler optimizes the first one."
- "Cache", with nothing about lines, contiguity or what gets loaded.
- For Python lists of lists, claiming the same effect at full strength. Each row is a separate object and
  each element a pointer, so the effect is weaker; a candidate who says so has understood.

**Push with:**
1. "Would the order still make a difference if the whole array fitted in the L1 cache?" (Hardly: everything
   stays cached whichever way it is walked.)
2. "What if the language stored arrays column after column, as Fortran does?" (The result reverses.)

## QUESTION 2
> Roughly how long does it take to read a value from the L1 cache, from main memory, and over a network
> round trip inside one data center? Orders of magnitude are enough.

**A strong answer at this level contains:**
- L1 cache: about 1 nanosecond. L2: a few nanoseconds. L3: tens of nanoseconds.
- Main memory: about 100 nanoseconds.
- A round trip inside one data center: about half a millisecond, which is 500,000 nanoseconds.
- The ratios are the useful part: memory is about a hundred times slower than L1, and a network round trip
  is thousands of times slower than memory.

**Usual wrong or shallow answers:**
- Wrong units (milliseconds for a memory read).
- "All of these are fast", with no ratios.

**Push with:**
1. "A loop makes a hundred million reads at random positions in a huge array. Estimate how long it runs."
   (It depends on whether one read's position comes from the previous read. If it does, as in walking a
   linked list or a tree, the misses cannot overlap: about 100 ns each, so about ten seconds. If the
   positions are independent, for example taken from a random-number generator or the loop counter, the
   processor has many misses in flight at once and the loop takes about a second or less. Reading the same
   array in order takes well under a tenth of a second. Measured for this key on an ARM Mac: 4 ns a read
   independent, 100 ns a read dependent. "Ten seconds" is a full answer only with the dependence stated, or
   offered as the upper bound.)
2. "Why several levels of cache and not one big fast one?" (A larger cache takes longer to search and sits
   further from the core. A small L1 can answer in a few cycles; the large L3 is slower and shared between
   cores.)

## QUESTION 3
> Why is walking a linked list usually slower than walking an array of the same length?

**A strong answer at this level contains:**
- Array elements are contiguous, so the cache-line and prefetch effects above apply, and the address of the
  next element is known before the current one is read.
- List nodes are allocated one at a time and can be anywhere on the heap. Each step follows a pointer to an
  unpredictable address, which is likely a cache miss, and the CPU cannot start fetching the next node until
  the current one has arrived.
- Each node also carries a pointer or two and allocator overhead, so fewer elements fit in each cache line.
- Both are O(n).

**Usual wrong or shallow answers:**
- "A list is O(n) and an array is O(1)." For walking the whole thing both are O(n).
- "Pointers are slow."

**Push with:**
1. "When is a linked list still the right choice?" (When elements must keep their addresses, when a node you
   already hold must be removed or moved in constant time, or when one large contiguous block is not
   available.)
2. "Does a hash table have the same problem?" (A table with a chain per bucket does, since each lookup
   follows pointers. One that stores entries in the table itself probes neighbouring slots and behaves
   better. Any sound reasoning is enough.)

## GRADING THIS BLOCK
- **Solid:** explains the loop difference with cache lines and contiguity, gives latencies in the right
  order of magnitude with units, and names pointer chasing for the list.
- **Shaky:** says "cache locality" without being able to say what a miss loads, or has the numbers off by a
  thousand.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
