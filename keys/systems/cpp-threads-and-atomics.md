# INTERVIEWER KEY: Threads, locks and atomics in C++ (systems block, C++)

Sealed. Read privately before a quiz that includes `cpp-threads-and-atomics`. Level: core. The C++ spelling
of the concurrency blocks, and ordinary new-graduate material for a C++ role. Ask it only after
`data-races-and-locks` and `condition-variables-and-semaphores` have been quizzed. The memory-order
arguments are the one part that belongs to experienced candidates; do not mark their absence down.

## QUESTION 1
> Why use std::lock_guard and not call lock and unlock on the mutex yourself?

**A strong answer at this level contains:**
- `std::lock_guard` is RAII for a mutex: it locks in its constructor and unlocks in its destructor.
- The unlock therefore happens on every way out of the scope: the end, an early return, an exception. With
  hand-written lock and unlock calls, a return or a throw between them leaves the mutex locked and every
  other thread blocked for good.
- It also makes the critical section visible as a block.

**Usual wrong or shallow answers:**
- "It is faster."
- "It is shorter."
- "It prevents deadlock." Not in general.

**Push with:**
1. "How do you hold the lock for only part of a function?" (Put the guard inside an inner block.)
2. "What happens if one thread locks the same `std::mutex` twice?" (Undefined behavior; in practice the
   thread waits for itself for ever.)
3. "A function has to lock two mutexes. What do you write?" (`std::scoped_lock lock(m1, m2);`, C++17. It
   takes both with an algorithm that cannot deadlock, whatever order they are named in, and unlocks both
   at the end of the scope. Two separate lock_guards deadlock if another thread takes the same pair in the
   other order.)
4. "A `std::thread` object goes out of scope while its thread is still running. What happens?" (If it is
   still joinable, meaning neither `join()` nor `detach()` has been called, its destructor calls
   std::terminate and the program ends. Join it, detach it, or use `std::jthread` from C++20, which joins
   in its destructor.)
5. "Many threads read a table and one thread updates it now and then. Which lock?" (`std::shared_mutex`:
   readers take it shared with `std::shared_lock` and run together, and the writer takes it exclusively
   with `std::unique_lock`. It costs more than a plain mutex for each lock and unlock, so it pays only
   when reads are frequent and the read section is not tiny.)

## QUESTION 2
> counter is a std::atomic<int>. Is counter++ safe from two threads? Is if (counter < 10) counter++ safe?

**A strong answer at this level contains:**
- `counter++` on a `std::atomic<int>` is one atomic read-modify-write. It is safe and no update is lost.
- `if (counter < 10) counter++` is not safe as a whole. The read and the increment are each atomic, but
  another thread can increment between them: two threads both see 9, both increment, and the counter reaches
  11.
- That is not a data race in the language's sense, so it is not undefined behavior. It is a race condition:
  the rule "never above 10" is broken.
- The fix is a compare-exchange loop, or a mutex around the two steps.

**Usual wrong or shallow answers:**
- "Both are safe, it is atomic."
- "Neither is safe."
- "`++` is not atomic, you have to call fetch_add." The operator on an atomic is atomic.

**Push with:**
1. "Write the compare-exchange loop for that bounded increment." (`int old = counter.load(); while (old < 10
   && !counter.compare_exchange_weak(old, old + 1)) {}`. On failure compare_exchange writes the current
   value into `old`, so the loop rechecks the bound. The weak form may fail even when the value matched,
   which is harmless inside a loop.)
2. "What is the difference between a data race and a race condition?" (A data race is two unsynchronized
   accesses to the same non-atomic object, at least one a write; in C++ it is undefined behavior. A race
   condition is any result that depends on timing, and can exist with no data race.)

## QUESTION 3
> Why does waiting on a std::condition_variable need a std::unique_lock and not a std::lock_guard?

**A strong answer at this level contains:**
- A wait has to unlock the mutex while the thread sleeps and lock it again before it returns.
- `std::lock_guard` cannot do that: it locks when constructed, unlocks when destroyed, and offers nothing in
  between. `std::unique_lock` has `lock()` and `unlock()` and keeps track of whether it holds the mutex, so
  the condition variable can release and retake it.
- The usual form is `std::unique_lock<std::mutex> lk(m); cv.wait(lk, [&]{ return !q.empty(); });`, where the
  second argument is the condition, rechecked after every wake-up.

**Usual wrong or shallow answers:**
- "unique_lock is exclusive and lock_guard is shared."
- "wait does not release the lock."

**Push with:**
1. "What does the form of wait that takes a condition do that the plain form does not?" (It is the loop
   `while (!condition()) wait(lk);` written for you, so spurious and stolen wake-ups are handled.)
2. "Does the thread that calls notify_one have to hold the mutex at that moment?" (Not for the call. It must
   hold it while changing the shared state. Notifying just after unlocking saves the woken thread from
   blocking on the mutex at once. Either is correct.)

## GRADING THIS BLOCK
- **Solid:** lock_guard explained through exceptions and early returns, the check-then-act break on an
  atomic, and why wait needs a lock it can release.
- **Shaky:** knows which class to use where, without the reasons.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
