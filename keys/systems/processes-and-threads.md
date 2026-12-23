# INTERVIEWER KEY: Processes and threads (systems block, operating systems)

Sealed. Read privately before a quiz that includes `processes-and-threads`. Level: core. Almost every
fundamentals round opens here, so a weak answer sets the tone for the rest.

## QUESTION 1
> What do two threads in the same process share, and what does each have of its own?

**A strong answer at this level contains:**
- Shared: the address space, which means the code, the global variables and the heap; the open file
  descriptors; the process id, the working directory and the signal handlers.
- Its own: a stack, a set of registers including the program counter and stack pointer, and thread-local
  storage. The kernel also schedules each thread separately.
- The consequence, stated: because the heap and globals are shared, any data two threads both touch needs
  synchronization.

**Usual wrong or shallow answers:**
- "Threads share everything" or "threads share the stack".
- "Threads share memory and processes do not", with no account of which memory.
- Mixing up threads and cores ("a thread is a CPU").

**Push with:**
1. "Can thread A read a local variable that belongs to thread B?" (Yes, if it is handed a pointer to it.
   Both stacks are in the same address space and nothing enforces the separation. It becomes a dangling
   pointer when B's function returns.)
2. "One thread dereferences a null pointer. What happens to the others?" (The fault kills the whole process,
   every thread with it.)

## QUESTION 2
> A server must handle many clients at once. Give one reason to use a process per client and one reason to
> use a thread per client.

**A strong answer at this level contains:**
- Process per client: isolation. A crash or memory corruption in one handler cannot damage the others, and
  the kernel reclaims everything when the process exits. The cost is more memory, slower creation and
  switching, and that shared state needs a pipe, a socket or shared memory.
- Thread per client: cheap to create and switch, and shared state (a cache, a connection pool) is directly
  reachable. The cost is that one bad handler takes everyone down, and shared state needs locks.
- A good extra for Python users: in the default CPython build only one thread runs Python bytecode at a time
  because of the global interpreter lock, so CPU-bound work needs processes there.

**Usual wrong or shallow answers:**
- "Threads are faster" with nothing about what is given up.
- "Processes cannot communicate."
- "Processes for parallelism, threads for concurrency" as a rule. In most languages threads run in parallel
  on several cores.

**Push with:**
1. "Name two ways two processes can share data." (Any two of: pipe, socket, shared memory or a memory-mapped
   file, an ordinary file, a message queue.)
2. "Both designs struggle at a very large number of clients. Why?" (Each thread or process needs a stack and
   kernel bookkeeping, and switching among thousands of them costs time. The answer is an event loop, which
   is the `io-multiplexing` block; knowing that is a bonus.)

## QUESTION 3
> What happens, step by step, when a shell runs a command you type?

**A strong answer at this level contains:**
- The shell calls fork, which creates a child process that is a copy of the shell: same code, same memory
  contents, same open file descriptors. fork returns twice: 0 in the child, the child's process id in the
  parent.
- The child calls exec with the program's path. exec replaces the child's memory image with the new program
  and starts it at its entry point. The process id and the open descriptors stay the same, which is how the
  shell sets up redirection between fork and exec.
- The parent calls wait, which blocks until the child exits and returns its exit status. Then the shell
  prints the next prompt.

**Usual wrong or shallow answers:**
- "The shell starts a new thread."
- Believing exec creates a process, or not knowing that fork returns in both processes.
- "fork copies all the memory" given as a real cost, with no idea of copy-on-write even when asked.

**Push with:**
1. "Why is fork cheap even for a process that uses gigabytes of memory?" (Copy-on-write. Parent and child
   share the same physical pages marked read-only, and a page is copied only when one of them writes to it.)
2. "What is a zombie process?" (A child that has exited but whose parent has not yet called wait, so the
   kernel still holds its exit status.)

## GRADING THIS BLOCK
- **Solid:** the shared and private lists are right, each design in question 2 has one real cost, and fork,
  exec and wait come in the right order.
- **Shaky:** knows threads share memory but cannot say which parts, or knows fork and exec by name but not
  what each returns or replaces.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
