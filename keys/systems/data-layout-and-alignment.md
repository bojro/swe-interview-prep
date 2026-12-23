# INTERVIEWER KEY: Data layout and alignment (systems block, memory and CPU caches)

Sealed. Read privately before a quiz that includes `data-layout-and-alignment`. Level: core. Reported mostly
for C++ roles. A candidate who has never written C or C++ can still reason through question 3.

## QUESTION 1
> A struct holds a 1-byte char, then an 8-byte integer, then another 1-byte char. On a typical 64-bit
> machine, how big is it, and how would you make it smaller without removing a field?

**A strong answer at this level contains:**
- 24 bytes. The first char is at offset 0. Seven bytes of padding follow so that the 8-byte integer starts
  at offset 8. The second char is at offset 16, and seven more bytes of padding at the end bring the size to
  a multiple of 8.
- Put the 8-byte field first and the two chars after it: 8 + 1 + 1, plus 6 bytes of padding at the end, is
  16. The general rule is to order fields from the largest alignment to the smallest.
- C and C++ do not reorder fields for you.

**Usual wrong or shallow answers:**
- 10, the sum of the field sizes.
- 17, forgetting the padding at the end.
- "The compiler rearranges the fields to save space."

**Push with:**
1. "Why is there padding after the last field?" (So that every element of an array of these structs is
   itself aligned. The size has to be a multiple of the alignment.)
2. "A packed struct removes the padding. What does that cost?" (Unaligned reads and writes, which are slower
   on some CPUs and not allowed on others, and a value that straddles two cache lines cannot be updated
   atomically in any cheap way.)

## QUESTION 2
> Why do compilers add padding at all?

**A strong answer at this level contains:**
- A CPU reads a value most cheaply when its address is a multiple of its size: an aligned 8-byte value lies
  within one cache line and is one access.
- A misaligned value can straddle two cache lines or two pages, which is slower, and some architectures
  fault on it.
- So each type has an alignment requirement, and the compiler lays structs out to meet it.

**Usual wrong or shallow answers:**
- "To make the size a power of two."
- "Memory comes in 8-byte blocks."
- "For security."

**Push with:**
1. "What is the alignment of a whole struct?" (The largest alignment among its fields.)
2. "How would you check a struct's size and field offsets without working them out by hand?" (`sizeof`,
   `alignof` and `offsetof`; a compiler warning such as `-Wpadded`.)

## QUESTION 3
> You have a million records with ten fields each, and a loop that reads one field of every record. How
> would you lay the data out so that loop runs fastest, and why?

**A strong answer at this level contains:**
- Keep each field in its own array, or at least move the one hot field into an array of its own. The loop
  then reads a million consecutive values: every byte the cache loads is used, and the prefetcher keeps
  ahead.
- With an array of whole records of, say, 80 bytes, the loop uses 8 bytes out of every 80 it pulls through
  the cache: about ten times the memory traffic for the same work.
- The trade: code that needs every field of one record now reads from ten places. The layout should follow
  how the data is read.
- The worst layout is an array of pointers to separately allocated records, which is what a list of objects
  is in Python or Java.

**Usual wrong or shallow answers:**
- "Use a hash map" or "add an index".
- "Sort the records."
- "It makes no difference, both are O(n)."

**Push with:**
1. "When is an array of whole records the better layout?" (When the program usually handles one record at a
   time and uses most of its fields.)
2. "Where have you seen a system built around this idea?" (A column-oriented database, a dataframe, NumPy
   arrays. Optional; no penalty for not knowing.)

## GRADING THIS BLOCK
- **Solid:** gets 24 and 16 with the padding in the right places, gives the hardware reason for alignment,
  and proposes one array per field with its cost.
- **Shaky:** knows padding exists but gets the size wrong, or proposes the field-per-array layout without
  being able to say why it is faster.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
