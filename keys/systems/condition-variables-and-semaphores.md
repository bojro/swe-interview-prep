# INTERVIEWER KEY: Condition variables and semaphores (systems block, concurrency)

Sealed. Read privately before a quiz that includes `condition-variables-and-semaphores`. Level: core. The
bounded queue is the most commonly reported concurrency coding task. These questions are its oral form; the
`bounded-queue` lab is the written one.

## QUESTION 1
> A consumer thread finds the queue empty. Describe exactly what it does with the lock and the condition
> variable until an item arrives.

**A strong answer at this level contains:**
- It takes the mutex and checks the condition (is the queue empty?) while holding it.
- Because the queue is empty it calls wait on the condition variable, passing the mutex. wait releases the
  mutex and puts the thread to sleep as one atomic step, so no signal can slip in between.
- A producer takes the mutex, adds an item, signals the condition variable and releases the mutex.
- The consumer wakes. wait takes the mutex again before it returns. The consumer rechecks the condition,
  removes the item and releases the mutex.

**Usual wrong or shallow answers:**
- Polling: "while the queue is empty, sleep ten milliseconds".
- Spinning on the condition while holding the lock. The producer can then never add anything.
- Checking the condition without the lock, or "wait keeps the lock while it sleeps".

**Push with:**
1. "What goes wrong if the consumer checks for empty, releases the lock, and only then waits?" (A lost
   wake-up. The producer adds an item and signals in the gap, nobody is waiting yet, and the consumer then
   sleeps with an item sitting in the queue.)
2. "Is a signal remembered if no thread is waiting when it is sent?" (No. A condition variable has no
   memory, which is why the state lives in a shared variable that is checked before waiting. A semaphore
   does remember.)

## QUESTION 2
> Why must the condition be rechecked in a while loop after a wait returns, and not with a single if?

**A strong answer at this level contains:**
- Waking up means "the state may have changed", not "the condition is true". Between the signal and the
  moment the woken thread gets the lock back, another thread can run and take the item.
- Waits are also allowed to return with no signal at all (a spurious wake-up).
- When one signal wakes several waiters, or producers and consumers share one condition variable, some of
  the woken threads have nothing to do.
- With `if`, such a thread carries on as though the condition held and removes from an empty queue.

**Usual wrong or shallow answers:**
- "Because of spurious wake-ups" and nothing else. True but partial: push for the stolen-item case.
- "To be safe", with no scenario.

**Push with:**
1. "Give me a sequence with two consumers and one producer in which `if` breaks." (C1 waits. The producer
   adds an item and signals. C2 arrives, gets the lock first and takes the item. C1 gets the lock, does not
   recheck, and removes from an empty queue.)
2. "When would you wake all the waiters, and when one?" (One when a single waiter can use the change and
   every thread on that condition variable waits for the same thing, as with one item added to a queue
   that has a condition variable for each condition. All of them when more than one waiter may be able to
   go ahead, when threads waiting for different conditions share one condition variable, and at shutdown.)

## QUESTION 3
> What is the difference between a mutex and a semaphore? Give one job a semaphore does that a mutex cannot.

**A strong answer at this level contains:**
- A mutex has two states and an owner: the thread that locked it is the one that unlocks it. It is for
  mutual exclusion.
- A semaphore is a counter that never goes below zero. Acquire waits until the count is above zero and then
  takes one; release adds one and wakes a waiter. It has no owner: any thread may release. The block's
  reading describes the same thing with a counter that is decremented first and may go negative, the
  negative value being the number of waiters. Accept either description.
- A semaphore started at N lets at most N threads use something at once (a connection pool). Started at 0 it
  is a signal one thread waits for and another sends, and the signal is remembered if it is sent first.

**Usual wrong or shallow answers:**
- "A semaphore is a mutex that lets several threads in", with nothing about ownership or signalling.
- "A mutex is a binary semaphore", claimed as identical.
- Not knowing what acquire does when the count is zero.

**Push with:**
1. "How would you build the bounded queue from semaphores?" (Two counting semaphores, one for empty slots
   starting at the capacity and one for filled slots starting at zero, and a mutex around the buffer. A
   producer acquires an empty slot, locks, adds, unlocks, releases a filled slot.)
2. "In that design, what happens if the producer takes the mutex before it acquires the semaphore?"
   (Deadlock when the queue is full: the producer sleeps holding the mutex, and no consumer can get the
   mutex to make room.)

## GRADING THIS BLOCK
- **Solid:** describes wait as release-and-sleep followed by reacquire, gives the stolen-item reason for the
  loop, and knows a semaphore counts and has no owner.
- **Shaky:** knows the pattern from memory ("lock, while, wait") but cannot say what each part prevents.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
