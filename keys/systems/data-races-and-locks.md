# INTERVIEWER KEY: Data races and locks (systems block, concurrency)

Sealed. Read privately before a quiz that includes `data-races-and-locks`. Level: core. Often asked with
code on screen. If the user works in Python, expect "the GIL makes it safe" and push on it.

## QUESTION 1
> Two threads each run counter = counter + 1 a million times with no lock. What values can the counter end
> at, and why?

**A strong answer at this level contains:**
- counter = counter + 1 is three steps: read the value, add one, write it back. Two threads can both read
  the same value, both add one and both write, and one update is lost.
- So the result is at most 2,000,000 and usually less, by an amount that changes from run to run. 2,000,000
  is possible and not guaranteed. (In theory the total can be as low as 2; knowing that is not expected.)
- In C and C++ this is a data race, which is undefined behavior, so the standard promises nothing at all,
  and an optimizing compiler may even turn the loop into a single addition that hides the bug.
- In CPython the global interpreter lock makes one bytecode instruction atomic, but the increment is several
  instructions, so updates can still be lost. Recent versions switch threads rarely inside such a loop,
  which hides the bug without removing it. That is the default build. The free-threaded build (3.13 and
  later) has no such lock, and there the plain increment is expected to lose updates readily. The
  `python-threads-and-the-gil` block asks about this directly.

**Usual wrong or shallow answers:**
- "Two million, each thread adds a million."
- "Python has the GIL, so it is safe."
- "Somewhere between one and two million" given as a firm lower bound with no mechanism. Accept the range if
  the lost-update mechanism is explained.

**Push with:**
1. "Show me an interleaving of the two threads that loses one update." (A reads 5. B reads 5. A writes 6. B
   writes 6.)
2. "Give two different fixes and one cost of each." (A mutex around the increment: threads wait for each
   other. An atomic increment: works only for a single variable. A private counter per thread, added up at
   the end: needs the code restructured.)

## QUESTION 2
> What is a critical section, and what does a mutex guarantee about it?

**A strong answer at this level contains:**
- A critical section is a piece of code that reads or changes shared state and is only correct if one thread
  at a time runs it.
- A mutex guarantees mutual exclusion: at most one thread holds it, and any other thread that asks for it
  waits until it is released.
- The mutex protects data only by agreement: every access to the data, reads included, has to happen while
  holding the same mutex. Nothing stops code that skips the lock.
- It does not guarantee the order in which waiters get the lock, and it does not prevent deadlock.

**Usual wrong or shallow answers:**
- "A mutex locks the variable."
- "Only the writers need the lock."
- "It makes the code atomic", without "with respect to other threads that take the same mutex".

**Push with:**
1. "Why do readers need the lock too?" (A reader can see a state that is half-updated, for example two
   fields that are meant to agree. In C++ an unlocked read alongside a write is still a data race.)
2. "What goes wrong if a thread returns early or throws while holding the lock?" (It is never released and
   every other thread blocks for good. Use a scoped form: `with lock:` in Python, `std::lock_guard` in C++.)

## QUESTION 3
> What is the difference between a spinlock and a mutex that puts a waiting thread to sleep, and when is
> each the better choice?

**A strong answer at this level contains:**
- Spinlock: the waiting thread loops, testing the lock with an atomic instruction, and keeps its CPU. There
  is no context switch and it gets the lock within nanoseconds of its release. It burns a core while it
  waits.
- Sleeping mutex: the kernel puts the waiting thread to sleep and wakes it on release. It uses no CPU while
  waiting and pays two context switches and a wake-up delay, which is microseconds.
- Spin when the critical section is shorter than a context switch, there are spare cores so that the holder
  is running, and latency is worth more than CPU time. Sleep when the hold time is long or unknown, or there
  are more threads than cores. On one core spinning is pointless, because the holder cannot run while you
  spin.
- Real mutexes combine the two: they spin briefly and then sleep.

**Usual wrong or shallow answers:**
- "Spinlocks are faster", as a general statement.
- "A mutex always makes a system call."
- Not knowing what the waiting thread is doing in either case.

**Push with:**
1. "The thread holding a spinlock is descheduled. What happens to the threads waiting for it?" (They spin
   for their whole time slices and achieve nothing. This is the main risk of spinlocks in ordinary
   programs.)
2. "Does taking a mutex that nobody else wants cost a system call?" (On Linux, no. It is one atomic
   operation in user space, and the kernel is involved only when there is contention.)

## GRADING THIS BLOCK
- **Solid:** explains the lost update as read, add, write with an interleaving, states what a mutex does and
  does not guarantee, and can say what a waiting thread does under each kind of lock.
- **Shaky:** knows the answer is "use a lock" but cannot produce the interleaving, or thinks the GIL or the
  lock itself protects the variable.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
