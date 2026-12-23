# INTERVIEWER KEY: Serving many connections (systems block, networking)

Sealed. Read privately before a quiz that includes `io-multiplexing`. Level: stretch. Stretch block, asked
mainly for infrastructure roles. A new graduate who can explain question 1 and has the idea of question 3 is
above the bar.

## QUESTION 1
> A server uses one thread per connection. What goes wrong at ten thousand connections, and what is the
> alternative?

**A strong answer at this level contains:**
- Each thread needs a stack and kernel bookkeeping, so ten thousand threads reserve gigabytes of address
  space and a good deal of real memory, and the scheduler spends time switching among them. Most of them are
  doing nothing but waiting in recv on an idle connection.
- The alternative is an event loop: make the sockets non-blocking, register them with the kernel, and have
  one thread ask which are ready, handle each ready one without blocking, and ask again. An idle connection
  then costs only its socket buffers and a small state record.
- The cost of the event loop: no handler may block, the logic for a connection is split across callbacks or
  written with async and await, and one loop uses one core.

**Usual wrong or shallow answers:**
- "Use more threads" or "a bigger machine".
- "Threads are slow", with no idea which resource runs out.
- "Use async", with no account of what the kernel provides underneath.

**Push with:**
1. "Does an event loop make an individual request faster?" (No. It lowers the cost of each idle connection.
   A handler that needs a lot of CPU is worse in an event loop, because everyone waits for it.)
2. "How do you use several cores with this design?" (Run one loop per core, as threads or processes, each
   accepting connections.)

## QUESTION 2
> In an event loop, what happens to every other client if one handler makes a blocking call?

**A strong answer at this level contains:**
- The loop is one thread. While a handler is blocked (a disk read, a name lookup, a blocking database call,
  a long computation) the loop cannot get back to asking which sockets are ready.
- Every other client waits for that whole time, although their sockets are ready.
- The fixes: use the non-blocking form of the call, or hand blocking and CPU-heavy work to a pool of worker
  threads and let the loop pick up the result.

**Usual wrong or shallow answers:**
- "Only that client is delayed."
- "The operating system switches to another handler." There is one thread.

**Push with:**
1. "Which everyday calls is it easy to block on by accident?" (File reads and writes, name resolution,
   logging to disk, taking a lock, and client libraries for HTTP or databases that are not written for an
   event loop.)
2. "How would you find out in production that this is happening?" (Measure how long each turn of the loop
   takes and raise an alert when one exceeds a threshold.)

## QUESTION 3
> Why does epoll handle a large number of connections better than select?

**A strong answer at this level contains:**
- select: on every call the program hands the kernel the full set of descriptors, the kernel checks each
  one, and the program then scans the full set for the ready ones. The work is proportional to the number of
  connections on every call, however few are active. It is also limited to 1,024 descriptors by default.
- poll removes the fixed limit and does the same linear work.
- epoll: the program registers its descriptors with the kernel once. The kernel keeps a list of those that
  have become ready, and each wait returns only that list. The work is proportional to the number of ready
  connections. epoll is Linux only; kqueue on macOS and the BSDs and completion ports on Windows fill the
  same role.
- With ten thousand connections of which a handful are active at any moment, that is the difference between
  checking ten thousand and handling a handful.

**Usual wrong or shallow answers:**
- "epoll is asynchronous I/O" or "epoll uses more threads".
- "It is newer."

**Push with:**
1. "With twenty connections, is epoll faster than select?" (No difference worth measuring. select and poll
   are fine for small sets.)
2. "What is the difference between level-triggered and edge-triggered notification?" (Level-triggered
   reports a socket for as long as it is readable. Edge-triggered reports once when it becomes readable, so
   the program has to read until nothing is left. Not expected of new graduates.)

## GRADING THIS BLOCK
- **Solid:** names the resource that runs out with threads, describes the event loop and its one hard rule,
  and explains epoll as work proportional to ready sockets.
- **Shaky:** knows the words "event loop" and "epoll" without the cost model behind either.
- **Missing:** has not met the terms. For a new graduate outside infrastructure roles this is a gap to note
  and not a mark against the session.
