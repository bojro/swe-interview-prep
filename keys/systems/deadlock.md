# INTERVIEWER KEY: Deadlock (systems block, concurrency)

Sealed. Read privately before a quiz that includes `deadlock`. Level: core. Short block. Most candidates
know the two-lock example; the four conditions and the choice of a lock order are where answers thin out.

## QUESTION 1
> Thread A locks X and then Y. Thread B locks Y and then X. Describe the sequence of events that leaves both
> stuck forever.

**A strong answer at this level contains:**
- A locks X. Before A asks for Y, B locks Y. A asks for Y and waits because B holds it. B asks for X and
  waits because A holds it. Each holds what the other needs and neither will let go.
- It depends on timing. If A gets both locks before B starts there is no deadlock, so the program can pass
  its tests for a long time.

**Usual wrong or shallow answers:**
- "They both lock X at the same moment."
- Describing a wrong result (a race) when the question is about a hang.
- "The operating system notices and breaks it." For ordinary mutexes it does not.

**Push with:**
1. "How would you notice this in a running program, and find where it is?" (The program hangs and uses no
   CPU. A thread dump or a debugger shows each thread blocked in a lock call and which lock it holds.)
2. "Would one lock in place of X and Y fix it, and what would that cost?" (Yes. Work that used to need only
   one of the two now waits as well, so less runs at once.)

## QUESTION 2
> What four conditions must all hold for a deadlock, and which one does a fixed lock order remove?

**A strong answer at this level contains:**
- Mutual exclusion: the resources are held exclusively.
- Hold and wait: a thread keeps what it has while it waits for more.
- No preemption: nothing can take a resource away from the thread holding it.
- Circular wait: there is a cycle of threads, each waiting for something the next one holds.
- A fixed order for taking locks removes circular wait. If every thread takes X before Y, no cycle can form.

**Usual wrong or shallow answers:**
- Three of the four, or "starvation" or "race condition" offered as one of them.
- "Lock ordering removes mutual exclusion."

**Push with:**
1. "How does trying for a lock with a timeout prevent deadlock, and what new problem can it bring?" (A
   thread that cannot get the second lock releases the first. The block's reading files this under no
   preemption, since the thread gives the lock up; "it breaks hold-and-wait" is also acceptable. Two
   threads can then retry in step for ever, a livelock; a random delay before retrying fixes it.)
2. "What is the difference between deadlock and starvation?" (In a deadlock no thread in the cycle can ever
   go on. A starved thread could go on, but keeps losing to others.)

## QUESTION 3
> A function moves money between two accounts and has to lock both. How do you choose the order to lock them
> in?

**A strong answer at this level contains:**
- The danger is two transfers in opposite directions at the same time, a to b and b to a, which lock the
  accounts in opposite orders if the order follows the arguments.
- Lock in an order that comes from the accounts themselves and not from which is the source: for example,
  always the smaller account id first.
- Handle a transfer from an account to itself, which would otherwise try to take the same lock twice.
- In C++ the library does this: `std::scoped_lock lock(a.mutex, b.mutex);` (C++17) takes both mutexes with
  an algorithm that cannot deadlock, whatever order they are named in. A C++ candidate who gives this in
  place of an ordering has answered the question; ask what they would do without it.

**Usual wrong or shallow answers:**
- "Lock the source and then the destination."
- "Create a lock for each transfer." A lock nobody else uses protects nothing.
- Lock the source, withdraw, unlock, then lock the destination and deposit, without saying that the money is
  in neither account in between. With that consequence stated it is a legitimate design; ask whether it is
  acceptable here.

**Push with:**
1. "What if the accounts had no id to order by?" (Order by memory address, or use one extra lock to break
   ties, or one lock for all transfers.)
2. "Why not one global lock for every transfer?" (It is correct and simple, and every transfer waits for
   every other. A good answer says to start there and change it when measurements show contention.)

## GRADING THIS BLOCK
- **Solid:** gives the interleaving, all four conditions with the one that ordering removes, and an order
  taken from the accounts with the self-transfer case.
- **Shaky:** can draw the two-lock hang but lists the conditions wrongly, or orders the locks by argument
  position.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
