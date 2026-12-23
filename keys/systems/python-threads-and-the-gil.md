# INTERVIEWER KEY: Python threads and the GIL (systems block, concurrency)

Sealed. Read privately before a quiz that includes `python-threads-and-the-gil`. Level: core, for a user
who interviews in Python. Leave it out for a user who interviews only in C++ or Java. Firms that accept
Python expect a candidate to know how their own language runs threads. The version facts below were read
in the Python documentation in December 2026; the free-threaded build was not run for this key.

## QUESTION 1
> What is the global interpreter lock in CPython, and what does it protect and not protect in your own code?

**A strong answer at this level contains:**
- It is a lock inside the CPython interpreter. A thread has to hold it to run Python bytecode, so in the
  default build one thread runs Python code at a time, however many cores the machine has. The threads are
  real operating-system threads.
- It protects the interpreter's own state, mainly the reference counts on objects. As a side effect a
  single operation on a built-in type is atomic: `L.append(x)`, `D[k] = v`, `x = y`.
- It does not protect anything made of several steps: `counter += 1` (read, add, store), a check followed
  by an action (`if k not in d: d[k] = v`), or two variables that have to agree. The interpreter can switch
  threads between any two bytecode instructions. Those need a `threading.Lock`.
- A thread gives the lock up while it waits: on network or disk I/O, in `time.sleep`, and inside many C
  extensions such as NumPy, zlib and hashlib.

**Usual wrong or shallow answers:**
- "The GIL makes Python thread-safe" or "with the GIL you do not need locks".
- "Python threads are not real threads."
- "Only one thread exists at a time." Many exist; one runs bytecode.

**Push with:**
1. "Is `counter += 1` safe from two threads? Why does a quick test usually print the right total?" (Not
   safe: it is several bytecode instructions. A waiting thread asks for the lock every 5 milliseconds, and
   recent versions hand it over only at certain points such as the end of a loop pass or a call, so a tight
   loop is rarely split between its read and its store. The bug is still there.)
2. "When does a running thread give up the lock?" (When it blocks, as above, and otherwise when another
   thread has been waiting for the switch interval, 5 milliseconds by default.)

## QUESTION 2
> You have a CPU-bound job and an I/O-bound job to speed up in Python. Which of threads, processes and
> asyncio would you use for each, and why?

**A strong answer at this level contains:**
- I/O-bound work, which spends its time waiting on the network or the disk: threads work, because a thread
  that is waiting has released the lock. `ThreadPoolExecutor` is the usual form.
- asyncio also suits I/O-bound work. It is one thread running an event loop, and each task hands control
  back at every `await`. It carries thousands of connections with little memory for each, it needs
  libraries written for it, and one blocking call or long computation stalls every task.
- CPU-bound work in pure Python: threads give no speedup in the default build, because one thread runs
  bytecode at a time. Use processes (`multiprocessing`, `ProcessPoolExecutor`). Each process has its own
  interpreter and its own lock, so they run on separate cores.
- What processes cost: they are slower to start, each has its own memory, and arguments and results are
  pickled and copied between them.
- The other way out for CPU-bound work: move the hot loop into NumPy or another C extension that releases
  the lock, after which threads do run in parallel.

**Usual wrong or shallow answers:**
- "Threads for everything" or "threads never help in Python".
- "asyncio makes the code parallel."
- "Processes share memory the way threads do."

**Push with:**
1. "Why does asyncio not help a CPU-bound job?" (It is one thread. A computation never reaches an `await`,
   so the loop cannot run anything else, and nothing runs in parallel in any case.)
2. "What does it cost to hand a large list to a worker process?" (It is pickled, sent through a pipe and
   unpickled: a full copy on the way in, and another for the result. For large data that can cost more
   than the work saved. Split the data into chunks, load it inside the worker, or use shared memory.)

## QUESTION 3
> What is the free-threaded build of CPython, and what changes for a threaded program that runs on it?

**A strong answer at this level contains:**
- A build of CPython with the global interpreter lock removed. It has been available as an optional build
  since Python 3.13 and officially supported since 3.14. It is not the default; the ordinary `python`
  still has the lock.
- On it, threads run Python bytecode in parallel on several cores, so CPU-bound threaded code can get
  faster with more threads.
- The rules for correct code are the same and now show: single operations on built-in containers are still
  protected by locks inside them, and anything made of several steps, such as `counter += 1`, loses updates
  far more readily because the threads do run at the same moment. Code that was safe by accident
  needs its locks.
- What it costs: single-threaded code runs somewhat slower (the documentation gives about 1 to 8 percent),
  it uses more memory, and importing an extension module that has not declared support turns the lock back
  on.

**Usual wrong or shallow answers:**
- "Python 3.13 removed the GIL." The default build still has it.
- "Without the GIL you do not need locks." It needs more of them.
- Confusing it with another implementation such as PyPy.

**Push with:**
1. "Does an existing threaded program get faster on it without changes?" (Only if the lock was what held
   it back: several threads doing CPU-bound work in Python. I/O-bound threads were already fine, and a
   program whose threads all queue for one `threading.Lock` still runs one at a time.)
2. "A program was correct on the default build. Is it correct on this one?" (If it took a lock around every
   compound operation, yes. If it leaned on the interpreter switching threads rarely, its races now show.)

## GRADING THIS BLOCK
- **Solid:** one thread runs bytecode at a time and compound operations still need a lock; threads or
  asyncio for I/O-bound work and processes for CPU-bound work, with one cost of processes; and the
  free-threaded build as an optional build in which threads run in parallel.
- **Shaky:** says "use multiprocessing because of the GIL" without being able to say what the lock does, or
  believes the lock makes `counter += 1` safe.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
