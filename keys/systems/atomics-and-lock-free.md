# INTERVIEWER KEY: Atomics and lock-free code (systems block, concurrency)

Sealed. Read privately before a quiz that includes `atomics-and-lock-free`. Level: stretch. Stretch block. A
new graduate who answers question 2 well and question 1 roughly is doing fine; the memory-ordering follow-up
is asked of experienced candidates.

## QUESTION 1
> What does compare-and-swap do, and how would you use it to add one to a shared counter without a lock?

**A strong answer at this level contains:**
- Compare-and-swap takes a location, an expected value and a new value. As one indivisible step: if the
  location holds the expected value, it writes the new one and reports success; otherwise it writes nothing
  and reports failure. It is a single instruction on x86 and on recent ARM. Other CPUs build it from a
  load-linked and store-conditional pair, which can fail for no visible reason; that is why C++ offers
  `compare_exchange_weak` for use in loops.
- The counter: read the current value into `old`; try compare-and-swap from `old` to `old + 1`; if it fails,
  another thread got in between, so read again and retry. No update can be lost.
- For a plain counter an atomic add does the same in one step with no loop.

**Usual wrong or shallow answers:**
- "It compares two variables and swaps them."
- A loop that does not read the value again after a failure.
- "Atomic means it takes a lock inside." Not for word-sized values on mainstream hardware.

**Push with:**
1. "What is the ABA problem?" (Between the read and the compare-and-swap the value goes from A to B and back
   to A. The swap succeeds although the state changed, which is harmful when the values are pointers to
   nodes that were freed and reused. The name and the idea are enough.)
2. "Is a compare-and-swap loop always faster than a mutex?" (No. Under heavy contention it retries a lot and
   the cache line bounces between cores, and an uncontended mutex is itself about one atomic operation.)

## QUESTION 2
> Two threads each increment their own separate counter, yet the program runs slower than one thread doing
> both jobs. What could cause that, and how would you fix it?

**A strong answer at this level contains:**
- The two counters sit next to each other in memory, inside the same cache line (64 bytes on most
  machines).
- A core has to own a cache line exclusively to write to it, so every increment by one thread invalidates
  the line in the other core's cache. The line travels back and forth between the cores on each write. This
  is called false sharing: no data is shared, but the line is.
- The fix is to put the counters on different lines, by padding or aligning each to the line size (64
  bytes on x86; `std::hardware_destructive_interference_size` in C++17 gives a safe value for the target),
  or to have each thread count in a local variable and write the shared location once at the end.

**Usual wrong or shallow answers:**
- "Lock contention." There are no locks.
- "The threads are running on the same core" or "context switches".
- "Memory is too slow for two threads."

**Push with:**
1. "Why does the hardware work in whole cache lines here?" (Ownership of memory between cores is tracked for
   each line, not for each byte.)
2. "Two threads only read neighbouring variables and nobody writes them. Is there a slowdown?" (No. Any
   number of cores can hold a line that is only being read.)

## QUESTION 3
> When is an atomic variable enough, and when do you still need a mutex?

**A strong answer at this level contains:**
- An atomic is enough when the shared state is one variable and each operation on it is a single atomic
  step: a counter, a flag, a pointer replaced as a whole.
- A mutex is needed when a rule spans several variables (a size and a buffer, two balances), or when an
  operation is check-then-act or takes several steps. With each variable atomic on its own, another thread
  can still see or change the state between the steps.
- A mutex with a condition variable is also needed whenever a thread has to wait for something to become
  true.

**Usual wrong or shallow answers:**
- "Atomics are always better because they are faster."
- "Make every field atomic and the class is thread-safe."

**Push with:**
1. "Two atomic variables must always be equal, and thread A sets both. Can thread B see them different?"
   (Yes, in the moment between the two writes.)
2. "What do the memory-order arguments on C++ atomics control?" (How strongly an atomic operation is ordered
   relative to other memory operations. The default is the strongest and the safe choice; the weakest gives
   atomicity and nothing more. Not expected of new graduates.)

## GRADING THIS BLOCK
- **Solid:** explains false sharing by cache-line ownership with a fix, describes compare-and-swap with the
  retry, and knows several variables need a lock.
- **Shaky:** has the names (CAS, false sharing) without the mechanism.
- **Missing:** has not met the terms. For a new graduate this is a gap to note and not a mark against the
  session.
