// The optional systems-fundamentals track: what happens inside one process, one
// operating system and one network connection, plus a C++ study plan. Sized for
// interns and new graduates aiming at trading firms and at low-level or
// infrastructure teams. Off by default.
//
// Written from public sources only (firms' published interview guidance,
// candidate reports, prep guides and the standard free textbooks; see
// systemsSources at the bottom), not from first-hand interview experience.
// Where those sources disagree, the text says so.
//
// The design track (systemDesign.js) covers many machines: load balancers,
// replication, partitioning, queues. Nothing here repeats it.
//
// There are no answers to the `check` questions and no lab solutions in this
// file and there never should be. Answers are sealed in
// keys/systems/<block-id>.md and lab solutions in keys/systems/labs/<lab-id>.md,
// read only by the interviewer session (keys/interviewer/INTERVIEWER-SYSTEMS.md).
// The user answers a check question aloud before anything is explained.

// ---------- WHO GETS ASKED THIS ----------
export const systemsIntro =
  'Software interviews at trading firms, and for teams that build operating systems, databases, networking and other low-level infrastructure, often add questions about how a single machine works to the usual coding rounds: processes and threads, memory, CPU caches, concurrency, networking, and for C++ roles the language itself. ' +
  'The evidence that these topics are asked is moderate (two trading firms name them in their own published interview guidance, and candidate reports agree), and the evidence on how often interns and new graduates are asked, and at what depth, is weak: one firm\'s published guidance mentions none of it, some reports and prep guides say intern loops stay close to ordinary coding problems, and firms differ on whether C++ is required or any language is accepted. ' +
  'Skip this track if you are aiming at general software roles, where loops are coding and behavioral rounds and this material is rarely asked, or if you have not finished the LeetCode list. ' +
  'It was written from public sources (firms\' published guidance, candidate reports and prep guides), not from first-hand interviewing.';

// ---------- BUILDING BLOCKS ----------
// In study order. area: 'os', 'memory', 'concurrency', 'network' or 'cpp'.
// plain: what it is. asked: how it shows up in an interview (no answers).
// read: one or two free readings, each { label, url, what, minutes }, pointing
// at a chapter, a section or a talk and saying what to take from it.
// check: questions to answer aloud (no answers given here).
// minutes: [low, high] to learn the block, reading included.
// level: 'core' = a new graduate is realistically asked this; 'stretch' = depth
// mostly asked of experienced candidates, here for those who want it.
//
// The os, memory, concurrency and network blocks are language-neutral and add
// up to roughly 12 to 15 hours (one of them, python-threads-and-the-gil, is
// only for people interviewing in Python). The cpp blocks add roughly 7.5 to
// 9.5 hours and are only for people interviewing in C++ or for C++ roles.
export const systemsBlocks = [
  // ----- operating systems -----
  {
    id: 'processes-and-threads', area: 'os', title: 'Processes and threads',
    plain: 'A process is a running program with its own memory, its own open files and at least one thread. A thread is one path of execution inside a process; the threads of a process share most of what the process has, but not everything. Starting and switching between threads is cheaper than between processes, and the price is that they can damage each other\'s data.',
    asked: 'Usually the opening question of a fundamentals round: compare the two, then choose one for a given job and say what the choice costs.',
    read: [
      { label: 'OSTEP chapter 5: Process API', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-api.pdf', what: 'fork, exec and wait, and how a shell uses the three to run a command. Type in the first two examples if you have a Unix machine.', minutes: 25 },
      { label: 'OSTEP chapter 26: Concurrency: An Introduction', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf', what: 'The opening and sections 26.1 and 26.2: what a thread is, the picture of an address space with two stacks, and two threads being created and run.', minutes: 15 },
    ],
    check: [
      'What do two threads in the same process share, and what does each have of its own?',
      'A server must handle many clients at once. Give one reason to use a process per client and one reason to use a thread per client.',
      'What happens, step by step, when a shell runs a command you type?',
    ],
    minutes: [45, 55], level: 'core',
  },
  {
    id: 'system-calls-and-context-switches', area: 'os', title: 'System calls and context switches',
    plain: 'Application code runs in user mode, where it cannot touch hardware or another process\'s memory. To read a file or send a packet it asks the kernel through a system call. A context switch is the kernel stopping one thread and running another on the same CPU, which is how many threads take turns on a few cores.',
    asked: 'As "what happens when your program calls read", or "what does a context switch cost, and why would a latency-sensitive system try to avoid them".',
    read: [
      { label: 'OSTEP chapter 6: Limited Direct Execution', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-mechanisms.pdf', what: 'The trap into the kernel and back, the timer interrupt, and what is saved when the kernel switches from one process to another. The two timeline figures, 6.2 and 6.3, are the part to be able to redraw.', minutes: 35 },
    ],
    check: [
      'Your program calls read on a file. What happens between that call and the bytes arriving in your buffer?',
      'What is saved and restored in a context switch, and why does a switch cost more than the time it takes to save the registers?',
      'How does the operating system get control back from a thread that is stuck in an infinite loop?',
    ],
    minutes: [40, 50], level: 'core',
  },
  {
    id: 'file-descriptors-and-io', area: 'os', title: 'File descriptors and blocking I/O',
    plain: 'A file descriptor is a small integer a process uses to refer to something it has open: a file, a pipe, a socket, a terminal. Reads and writes on a descriptor block by default, meaning the calling thread sleeps until the operation can proceed. Data written to a file is not necessarily on the disk when the write call returns.',
    asked: 'As questions about what "blocking" means, about a read that returns fewer bytes than were asked for, or about how a program that wrote a file can still lose it in a power cut.',
    read: [
      { label: 'OSTEP chapter 39: Files and Directories', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/file-intro.pdf', what: 'Sections 39.3, 39.4 and 39.7: creating a file, reading and writing it, and fsync. Skip directories, links and permissions.', minutes: 15 },
      { label: 'CMU 15-213 lecture slides: System-Level I/O (CS:APP chapter 10)', url: 'https://www.cs.cmu.edu/afs/cs/academic/class/15213-f15/www/lectures/16-io.pdf', what: 'The slide on short counts, the slides on how the kernel represents open files and how fork shares them, and the motivation for buffered I/O.', minutes: 15 },
    ],
    check: [
      'What is a file descriptor, and what do descriptors 0, 1 and 2 refer to when a program starts?',
      'Your program writes a line to a file and the machine loses power a second later. Is the line on disk? What would you call to be sure, and what does that cost?',
      'A read asks for 4,096 bytes and returns 100. Name two situations where that is normal, and say what correct code does next.',
    ],
    minutes: [35, 45], level: 'core',
  },

  // ----- memory and CPU caches -----
  {
    id: 'stack-and-heap', area: 'memory', title: 'The stack and the heap',
    plain: 'A program\'s memory has two regions it allocates from while running. The stack holds each function call\'s local variables and is managed automatically as functions are called and return; every thread has its own. The heap holds memory the program asks for explicitly, which stays until it is freed or, in a managed language, collected.',
    asked: 'As a direct comparison, or inside a code snippet: where does each variable live, how long does it live, and what is wrong with this function\'s return value.',
    read: [
      { label: 'OSTEP chapter 13: The Abstraction: Address Spaces', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-intro.pdf', what: 'Section 13.3 and its figure: one process\'s address space, with code, a heap growing one way and a stack growing the other.', minutes: 10 },
      { label: 'OSTEP chapter 14: Memory API', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-api.pdf', what: 'Sections 14.1 and 14.4: stack memory versus heap memory, and the list of common errors with malloc and free. Each error on that list is an interview question.', minutes: 15 },
    ],
    check: [
      'Where do a function\'s local variables live, where does memory from malloc or new live, and when is each released?',
      'Why is allocating on the stack faster than allocating on the heap?',
      'A function returns the address of one of its local variables. What happens when the caller uses it?',
    ],
    minutes: [30, 40], level: 'core',
  },
  {
    id: 'virtual-memory', area: 'memory', title: 'Virtual memory and paging',
    plain: 'Every process sees its own private range of addresses. The hardware and the operating system translate each address to a place in physical memory, a page (commonly 4 KB) at a time, using a page table kept for each process. A small cache in the CPU called the TLB remembers recent translations, and a page fault is what the CPU raises when a translation cannot be completed.',
    asked: 'As "what is virtual memory and why have it", followed by a walk through what happens on one memory access, with the interviewer choosing which step to dig into.',
    read: [
      { label: 'OSTEP chapter 18: Introduction to Paging', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf', what: 'Sections 18.1 to 18.3 and 18.5: how an address splits into a page number and an offset, what a page table entry holds, and the memory trace.', minutes: 30 },
      { label: 'CMU 15-213 lecture slides: Virtual Memory Concepts (CS:APP chapter 9)', url: 'https://www.cs.cmu.edu/afs/cs/academic/class/15213-f15/www/lectures/17-vm-concepts.pdf', what: 'The slides on a page hit, a page fault and how the fault is handled, then the TLB hit and TLB miss slides. Stop at multi-level page tables.', minutes: 20 },
    ],
    check: [
      'Two processes each read address 0x1000 and get different values. How is that possible?',
      'Walk through what happens when a program reads a memory address, including the case where the translation is not in the TLB.',
      'What is a page fault? Give one case where the program carries on normally afterwards and one where it is killed.',
    ],
    minutes: [55, 65], level: 'core',
  },
  {
    id: 'cpu-caches', area: 'memory', title: 'CPU caches and locality',
    plain: 'Main memory is far slower than the processor, so CPUs keep small, fast copies of recently used memory in caches, usually three levels called L1, L2 and L3. Caches hold memory in fixed-size lines, usually 64 bytes. Two programs that do the same number of operations can differ in speed several times over depending on the order in which they touch memory.',
    asked: 'As two loops with the same big-O and the question "which is faster and why", or as "why is an array faster to walk than a linked list". Rough latency numbers are sometimes asked for.',
    read: [
      { label: 'CMU 15-213 lecture slides: Cache Memories (CS:APP chapter 6)', url: 'https://www.cs.cmu.edu/afs/cs/academic/class/15213-f15/www/lectures/12-cache-memories.pdf', what: 'The slide on writing cache-friendly code, the memory mountain, and the matrix multiplication example that compares six loop orders. The slides on cache organisation and simulation can be skimmed.', minutes: 20 },
      { label: 'Scott Meyers: CPU Caches and Why You Care (talk, code::dive 2014)', url: 'https://www.youtube.com/watch?v=WDIkqP4JbkE', what: 'The first 38 minutes: two measurements that the rest of the talk explains (the order a matrix is walked in, and a parallel count that does not scale), then the cache hierarchy, cache lines and prefetching, and false sharing, which explains the second measurement. A list of latency numbers to keep beside it is linked in the sources.', minutes: 40 },
    ],
    check: [
      'Summing a large two-dimensional array row by row is several times faster than summing it column by column. Why?',
      'Roughly how long does it take to read a value from the L1 cache, from main memory, and over a network round trip inside one data center? Orders of magnitude are enough.',
      'Why is walking a linked list usually slower than walking an array of the same length?',
    ],
    minutes: [65, 75], level: 'core',
  },
  {
    id: 'data-layout-and-alignment', area: 'memory', title: 'Data layout and alignment',
    plain: 'C and C++ place a struct\'s fields in memory in the order they are declared, and insert unused padding bytes so that each field starts at an address that is a multiple of its alignment. The order of the fields can therefore change the size of the struct. How records are grouped, as one array of whole records or as one array per field, decides how much of each cache line a loop uses.',
    asked: 'As "what is the size of this struct, and why", or as a design question about arranging records so that a hot loop touches less memory.',
    read: [
      { label: 'Eric Raymond: The Lost Art of Structure Packing', url: 'http://www.catb.org/esr/structure-packing/', what: 'Sections 3 to 5 (alignment requirements, padding, structure alignment) and section 7 on reordering. Skip bitfields.', minutes: 25 },
    ],
    check: [
      'A struct holds a 1-byte char, then an 8-byte integer, then another 1-byte char. On a typical 64-bit machine, how big is it, and how would you make it smaller without removing a field?',
      'Why do compilers add padding at all?',
      'You have a million records with ten fields each, and a loop that reads one field of every record. How would you lay the data out so that loop runs fastest, and why?',
    ],
    minutes: [30, 40], level: 'core',
  },
  {
    id: 'number-representation', area: 'memory', title: 'How numbers are stored',
    plain: 'A machine integer is a fixed number of bits, usually 32 or 64, and negative values are encoded in a scheme called two\'s complement. A value that takes more than one byte can be laid out in memory in either of two byte orders. Numbers with a fractional part are stored in floating point, a binary form of scientific notation that holds most decimal fractions only approximately.',
    asked: 'As "what happens when this integer overflows", "what is endianness and when does it matter", or "why is 0.1 + 0.2 not 0.3". At trading firms the last one leads to how you would store a price.',
    read: [
      { label: 'CMU 15-213 lecture slides: Bits, Bytes, and Integers (CS:APP chapter 2)', url: 'https://www.cs.cmu.edu/afs/cs/academic/class/15213-f15/www/lectures/02-03-bits-ints.pdf', what: 'Three runs of slides: 16 to 20 (unsigned and two\'s complement encodings and their ranges), 35 to 40 (addition and overflow), and 56 to 60 (byte ordering, with one value shown in both orders).', minutes: 10 },
      { label: 'The Floating-Point Guide: Basic Answers', url: 'https://floating-point-gui.de/basic/', what: 'The whole page, four short answers: why 0.1 + 0.2 comes out wrong, and what to do when sums have to be exact. The page it links to, "Floating Point", explains the format if you want more.', minutes: 5 },
    ],
    check: [
      'How is a negative integer stored in two\'s complement? What are the smallest and largest values of a signed 32-bit integer, and what happens when you add one to the largest?',
      'What is the difference between big-endian and little-endian byte order? Which do network protocols use, and when does a program have to care?',
      'Why does 0.1 + 0.2 not equal 0.3 in floating point, and why do trading systems usually keep prices as integers?',
    ],
    minutes: [20, 30], level: 'core',
  },

  // ----- concurrency -----
  {
    id: 'data-races-and-locks', area: 'concurrency', title: 'Data races and locks',
    plain: 'When two threads use the same data at the same time and at least one of them writes, the result depends on timing: updates get lost, or one thread sees data half-changed. The stretch of code that touches the shared data is called a critical section, and a mutex (a lock) makes threads go through it one at a time. These bugs are hard to find because they appear only under some orderings of the threads.',
    asked: 'As a few lines of code with two threads adding to a counter and the question "what can this print", followed by how to fix it and what the fix costs.',
    read: [
      { label: 'OSTEP chapter 26: Concurrency: An Introduction', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf', what: 'Sections 26.3 to 26.5: the shared counter, the three machine instructions behind one increment, and how an interrupt between them loses an update.', minutes: 15 },
      { label: 'OSTEP chapter 28: Locks', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf', what: 'Sections 28.1, 28.4, 28.7 and 28.8 (the idea, how a lock is judged, and a spin lock built from test-and-set), then 28.12 to 28.14 on why spinning wastes time and how sleeping replaces it. Skim the rest.', minutes: 30 },
    ],
    check: [
      'Two threads each run counter = counter + 1 a million times with no lock. What values can the counter end at, and why?',
      'What is a critical section, and what does a mutex guarantee about it?',
      'What is the difference between a spinlock and a mutex that puts a waiting thread to sleep, and when is each the better choice?',
    ],
    minutes: [50, 60], level: 'core',
  },
  {
    id: 'condition-variables-and-semaphores', area: 'concurrency', title: 'Condition variables and semaphores',
    plain: 'A lock stops two threads being in the same code at once, but it gives a thread no way to wait for something to become true, such as "the queue is not empty". A condition variable does that: a thread sleeps on it until another thread signals that the state has changed. A semaphore is a counter with waiting built in: taking from it waits while the count is zero.',
    asked: 'Often as a coding task: write a bounded queue that makes producers wait when it is full and consumers wait when it is empty. Also as "mutex versus semaphore".',
    read: [
      { label: 'OSTEP chapter 30: Condition Variables', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-cv.pdf', what: 'The producer and consumer problem, including the two broken versions that come before the correct one. Understanding why each is broken is the whole chapter.', minutes: 30 },
      { label: 'OSTEP chapter 31: Semaphores', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf', what: 'Sections 31.1 to 31.4: the definition, a semaphore used as a lock, a semaphore used to order two threads, and the producer and consumer solution. Stop before reader-writer locks.', minutes: 15 },
    ],
    check: [
      'A consumer thread finds the queue empty. Describe exactly what it does with the lock and the condition variable until an item arrives.',
      'Why must the condition be rechecked in a while loop after a wait returns, and not with a single if?',
      'What is the difference between a mutex and a semaphore? Give one job a semaphore does that a mutex cannot.',
    ],
    minutes: [50, 60], level: 'core',
  },
  {
    id: 'deadlock', area: 'concurrency', title: 'Deadlock',
    plain: 'A deadlock is a set of threads each waiting for something that another one of them holds, so that none can ever continue. The classic case is two threads that take the same two locks in opposite orders. Four conditions have to hold at once for it to happen, and prevention means making sure one of them cannot.',
    asked: 'As a snippet with two locks and the question "what can go wrong here", or directly as the conditions for deadlock and how to prevent it.',
    read: [
      { label: 'OSTEP chapter 32: Common Concurrency Problems', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf', what: 'Section 32.3: why deadlock happens, the four conditions, and prevention by lock ordering. Section 32.2, on bugs that are not deadlocks, is a useful ten-minute extra.', minutes: 25 },
    ],
    check: [
      'Thread A locks X and then Y. Thread B locks Y and then X. Describe the sequence of events that leaves both stuck forever.',
      'What four conditions must all hold for a deadlock, and which one does a fixed lock order remove?',
      'A function moves money between two accounts and has to lock both. How do you choose the order to lock them in?',
    ],
    minutes: [30, 40], level: 'core',
  },
  {
    id: 'python-threads-and-the-gil', area: 'concurrency', title: 'Python threads and the GIL',
    plain: 'For people who interview in Python. CPython, the standard Python interpreter, has a lock called the global interpreter lock, or GIL, that decides when a thread may run Python code. It changes what threads are good for in Python, and which of threads, processes and asyncio fits a given job. Since Python 3.13 there is also a build of the interpreter without the lock.',
    asked: 'As "what is the GIL", "do threads make Python code faster", or "this job is slow in Python: threads, processes or asyncio". Firms that let you interview in Python expect you to know how it runs your code.',
    read: [
      { label: 'Python documentation: threading, the introduction', url: 'https://docs.python.org/3/library/threading.html#introduction', what: 'The "Introduction" and the short section after it, "GIL and performance considerations": what threads suit, what the lock limits, and the modules the page points to for other kinds of work.', minutes: 5 },
      { label: 'Python documentation: Library and Extension FAQ, the questions on threads', url: 'https://docs.python.org/3/faq/library.html#what-kinds-of-global-value-mutation-are-thread-safe', what: 'Two answers: "What kinds of global value mutation are thread-safe?", with its two lists of operations, and "Can\'t we get rid of the Global Interpreter Lock?", which covers processes, C extensions and the free-threaded build.', minutes: 5 },
    ],
    check: [
      'What is the global interpreter lock in CPython, and what does it protect and not protect in your own code?',
      'You have a CPU-bound job and an I/O-bound job to speed up in Python. Which of threads, processes and asyncio would you use for each, and why?',
      'What is the free-threaded build of CPython, and what changes for a threaded program that runs on it?',
    ],
    minutes: [15, 25], level: 'core',
  },
  {
    id: 'atomics-and-lock-free', area: 'concurrency', title: 'Atomics and lock-free code',
    plain: 'An atomic operation is one the hardware completes as a single indivisible step, such as adding to an integer or a compare-and-swap. Code built from these can share data between threads without locks, which removes the waiting and is much harder to get right. Threads can also slow each other down through the CPU cache without sharing any variable at all.',
    asked: 'Mostly of experienced candidates: compare-and-swap, when an atomic beats a mutex, memory ordering, a queue with one producer and one consumer. New graduates are more likely to be asked whether a given counter is safe, or why two threads that share nothing still slow each other down.',
    read: [
      { label: 'Jeff Preshing: An Introduction to Lock-Free Programming', url: 'https://preshing.com/20120612/an-introduction-to-lock-free-programming/', what: 'What "lock-free" means, the compare-and-swap loop, and the names of the problems that follow (ABA, memory ordering). Names only; the depth is not asked at this level.', minutes: 15 },
      { label: 'cppreference: hardware_destructive_interference_size', url: 'https://en.cppreference.com/cpp/thread/hardware_destructive_interference_size', what: 'The example program, which measures two threads updating neighbouring counters with and without padding between them. Readable without knowing C++ well.', minutes: 15 },
    ],
    check: [
      'What does compare-and-swap do, and how would you use it to add one to a shared counter without a lock?',
      'Two threads each increment their own separate counter, yet the program runs slower than one thread doing both jobs. What could cause that, and how would you fix it?',
      'When is an atomic variable enough, and when do you still need a mutex?',
    ],
    minutes: [35, 45], level: 'stretch',
  },

  // ----- networking -----
  {
    id: 'tcp-and-udp', area: 'network', title: 'TCP and UDP',
    plain: 'TCP and UDP are the two transport protocols that carry almost all application traffic over the internet. TCP gives two endpoints a connection that delivers a stream of bytes in order, resending what is lost. UDP sends separate messages called datagrams with no connection: each one may arrive, arrive twice, arrive out of order or not arrive, and the application deals with it.',
    asked: 'As "what is the difference", then "which would you use for this, and why": a file transfer, a video call, a live price feed.',
    read: [
      { label: 'Beej\'s Guide to Network Programming: What is a socket?', url: 'https://beej.us/guide/bgnet/html/split/what-is-a-socket.html', what: 'The two kinds of internet socket, stream and datagram, and the short section on how data is wrapped in layers.', minutes: 15 },
      { label: 'High Performance Browser Networking: Building Blocks of UDP', url: 'https://hpbn.co/building-blocks-of-udp/', what: 'The opening and "Null Protocol Services": the list of what UDP leaves out. Skip the sections on NAT.', minutes: 10 },
    ],
    check: [
      'What does TCP guarantee that UDP does not, and what does each guarantee cost?',
      'You are sending live prices where only the newest value is useful. Which protocol would you pick, and what would you then have to handle yourself?',
      'A sender calls send twice on a TCP connection, 100 bytes each time. What might the receiver get from its reads, and how do applications mark where one message ends?',
    ],
    minutes: [30, 40], level: 'core',
  },
  {
    id: 'tcp-connection-lifecycle', area: 'network', title: 'How a TCP connection works',
    plain: 'A TCP connection opens with an exchange of three messages called the handshake. After that every byte is numbered, the receiver acknowledges what has arrived, and the sender resends what was not acknowledged. Two separate mechanisms, flow control and congestion control, limit how fast the sender may go.',
    asked: 'As "walk me through the handshake, and why three steps", "how does TCP know something was lost", or "flow control versus congestion control". Depth past that is mostly for experienced candidates.',
    read: [
      { label: 'High Performance Browser Networking: Building Blocks of TCP', url: 'https://hpbn.co/building-blocks-of-tcp/', what: 'Three-way handshake, flow control, slow start, congestion avoidance and head-of-line blocking. Skip the tuning advice at the end.', minutes: 40 },
    ],
    check: [
      'Describe the three steps that open a TCP connection. Why are two not enough?',
      'How does a TCP sender find out that data was lost, and what does it do about it?',
      'What is the difference between flow control and congestion control?',
    ],
    minutes: [45, 55], level: 'core',
  },
  {
    id: 'tcp-close-and-small-messages', area: 'network', title: 'Closing a connection, and small messages',
    plain: 'A TCP connection is closed one direction at a time: each side says when it has nothing more to send, and one side then keeps a record of the connection for a while in a state called TIME_WAIT. A connection can also be cut off at once with a reset. Separately, TCP has two habits meant to save packets, Nagle\'s algorithm on the sender and delayed acknowledgments on the receiver, and together they can hold a small message back for tens of milliseconds.',
    asked: 'As "how is a TCP connection closed, and what is TIME_WAIT for", as "FIN versus RST", or as a puzzle: a small message arrives 40 milliseconds late, why? The socket option TCP_NODELAY is usually the next thing asked about.',
    read: [
      { label: 'Vincent Bernat: Coping with the TCP TIME-WAIT state on busy Linux servers', url: 'https://vincent.bernat.ch/en/blog/2014-tcp-time-wait-state-linux', what: 'Three sections only: "About the TIME-WAIT state" with its state diagram, "Purpose", and "Socket lingering", which shows a close that ends in a reset. Skip the Linux tuning advice between them.', minutes: 5 },
      { label: 'Marc Brooker: It\'s always TCP_NODELAY. Every damn time.', url: 'https://brooker.co.za/blog/2024/05/09/nagle.html', what: 'The whole post: what Nagle\'s algorithm was for, what delayed acknowledgments are, and how the two together delay small messages.', minutes: 5 },
    ],
    check: [
      'One side of a TCP connection closes it. Which segments are exchanged before both sides have forgotten the connection, and which side is left waiting at the end, and why?',
      'What is the difference between a connection that ends with FIN and one that ends with RST? What does the program at the other end see in each case?',
      'A client sends a small request as two separate writes, and each reply arrives about 40 milliseconds late. What is happening, and what are two ways to fix it?',
    ],
    minutes: [15, 25], level: 'core',
  },
  {
    id: 'sockets', area: 'network', title: 'Sockets',
    plain: 'A socket is the operating system\'s handle for one end of a network conversation; to a program it is a file descriptor. A server and a client set their sockets up with different sequences of system calls. After that both sides send and receive bytes until one of them closes.',
    asked: 'As "which calls does a server make, in order, before it can talk to a client", or as a small coding task such as an echo server. Follow-ups are about what blocks and what a read of zero bytes means.',
    read: [
      { label: 'Beej\'s Guide to Network Programming: System Calls or Bust', url: 'https://beej.us/guide/bgnet/html/split/system-calls-or-bust.html', what: 'socket, bind, connect, listen, accept, send, recv and close, in the order a program uses them. The examples are in C and the calls have the same names in Python.', minutes: 25 },
      { label: 'Python documentation: Socket programming guide (the sockets HOWTO)', url: 'https://docs.python.org/3/howto/sockets.html', what: 'The same calls in Python, and the section on using a socket: why send and recv may handle fewer bytes than you asked for.', minutes: 15 },
    ],
    check: [
      'List the calls a TCP server makes, in order, from starting up to reading a client\'s first bytes, and say what each one does.',
      'accept returns a new socket. Why does the server not talk to the client on the listening socket?',
      'recv returns zero bytes. What does that mean, and how is it different from recv blocking?',
    ],
    minutes: [45, 55], level: 'core',
  },
  {
    id: 'io-multiplexing', area: 'network', title: 'Serving many connections',
    plain: 'With blocking sockets a thread that is waiting on one client cannot serve another, so the simple server uses one thread per connection. The alternative is to make the sockets non-blocking and ask the operating system which of them are ready, using select, poll, or epoll on Linux, then handle those in one loop called an event loop.',
    asked: 'Mostly of candidates for infrastructure roles: a thread per connection versus an event loop, and why epoll copes with more connections than select.',
    read: [
      { label: 'Beej\'s Guide to Network Programming: Slightly Advanced Techniques', url: 'https://beej.us/guide/bgnet/html/split/slightly-advanced-techniques.html', what: 'The sections on blocking and on poll. Read select only far enough to see how it differs.', minutes: 15 },
      { label: 'OSTEP chapter 33: Event-based Concurrency', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/threads-events.pdf', what: 'Sections 33.1 and 33.5: the event loop, and what a blocking system call does to it.', minutes: 10 },
    ],
    check: [
      'A server uses one thread per connection. What goes wrong at ten thousand connections, and what is the alternative?',
      'In an event loop, what happens to every other client if one handler makes a blocking call?',
      'Why does epoll handle a large number of connections better than select?',
    ],
    minutes: [30, 40], level: 'stretch',
  },
  {
    id: 'request-end-to-end', area: 'network', title: 'One request, end to end',
    plain: 'Fetching a web page uses several protocols stacked on each other: one to find the server\'s address, one to carry bytes reliably, one to encrypt them and one for the request itself. Each adds at least one network round trip before any content arrives. A new connection is therefore slow and a reused one is fast.',
    asked: 'As the open-ended "what happens when you type a URL and press enter". The interviewer picks one layer and digs until you run out.',
    read: [
      { label: 'alex/what-happens-when (GitHub)', url: 'https://github.com/alex/what-happens-when', what: 'The sections on the DNS lookup, opening a socket, the TLS handshake and the HTTP protocol. Skip the keyboard and the browser rendering.', minutes: 15 },
      { label: 'High Performance Browser Networking: Primer on Latency and Bandwidth', url: 'https://hpbn.co/primer-on-latency-and-bandwidth/', what: 'The four components of delay and the table of round-trip times between cities.', minutes: 10 },
    ],
    check: [
      'You type a URL and press enter. Name the steps, in order, between that and the first byte of the response arriving.',
      'Count the network round trips before the first byte of an HTTPS response arrives on a brand-new connection. Which of them does a reused connection skip?',
      'What does DNS do, and why is the answer usually faster the second time?',
    ],
    minutes: [30, 40], level: 'core',
  },

  // ----- C++ -----
  {
    id: 'cpp-object-lifetime-and-raii', area: 'cpp', title: 'Object lifetime and RAII',
    plain: 'A C++ object\'s lifetime starts when its constructor finishes and ends when its destructor starts, and the language fixes exactly when that is. RAII is the habit of using this: a class acquires a resource such as memory, a file or a lock in its constructor and releases it in its destructor.',
    asked: 'As "what is RAII", or as a snippet where you say which constructors and destructors run and in what order.',
    read: [
      { label: 'Arthur O\'Dwyer: Back to Basics: RAII and the Rule of Zero (CppCon 2019)', url: 'https://www.youtube.com/watch?v=7Qgd9B1KuMQ', what: 'The first 30 minutes: a hand-written vector class with no destructor, then the bugs each added special member function fixes.', minutes: 30 },
      { label: 'learncpp.com 15.4: Introduction to destructors', url: 'https://www.learncpp.com/cpp-tutorial/introduction-to-destructors/', what: 'When a destructor runs, and the example that prints a line as each object is created and destroyed.', minutes: 10 },
    ],
    check: [
      'What is RAII, and what problem does it solve that a matching pair of acquire and release calls does not?',
      'A function creates three local objects and then throws an exception. Which destructors run, and in what order?',
      'When does the destructor run for a local variable, for an object created with new, and for a member of another object?',
    ],
    minutes: [45, 55], level: 'core',
  },
  {
    id: 'cpp-pointers-references-const', area: 'cpp', title: 'Pointers, references and const',
    plain: 'A pointer is a variable that holds an address: it can be null, it can be changed to point somewhere else, and it has to be dereferenced to reach the object. A reference is another name for an existing object: it is bound when created and stays bound. const marks what may not be modified through a given name.',
    asked: 'As "how should this function take its argument", or as reading a declaration that mixes const and pointers aloud.',
    read: [
      { label: 'learncpp.com 12.6: Pass by const lvalue reference', url: 'https://www.learncpp.com/cpp-tutorial/pass-by-const-lvalue-reference/', what: 'When to pass by value and when by const reference. If references are new to you, read 12.3 first.', minutes: 15 },
      { label: 'learncpp.com 12.9: Pointers and const', url: 'https://www.learncpp.com/cpp-tutorial/pointers-and-const/', what: 'Pointer to const, const pointer, and both at once. Practise reading each declaration aloud.', minutes: 10 },
    ],
    check: [
      'When would you give a function a pointer parameter and when a reference?',
      'A function needs to read a large vector without changing it. How should the parameter be declared, and what would passing it by value cost?',
      'What is the difference between a pointer to const and a const pointer?',
    ],
    minutes: [30, 40], level: 'core',
  },
  {
    id: 'cpp-casts-allocation-static', area: 'cpp', title: 'Casts, new and delete, and static',
    plain: 'Three small parts of the language that every list of C++ interview questions includes. A cast converts a value from one type to another, and C++ has four named kinds. new and delete create and destroy objects on the heap, and they cannot be swapped for C\'s malloc and free. The keyword static means different things in different places, and it decides when some variables are created and destroyed.',
    asked: 'As quick questions near the start of a C++ round: "what are the C++ casts", "new versus malloc", "what does static mean", "when are globals constructed". Short, exact answers are expected.',
    read: [
      { label: 'Bjarne Stroustrup: C++ Style and Technique FAQ', url: 'https://www.stroustrup.com/bs_faq2.html', what: 'Three entries, found with the browser\'s search: "What good is static_cast?", which shows the named casts beside a C-style cast, "What is the difference between new and malloc()?" and "Can I mix C-style and C++ style allocation and deallocation?".', minutes: 5 },
      { label: 'learncpp.com 7.11: Static local variables', url: 'https://www.learncpp.com/cpp-tutorial/static-local-variables/', what: 'The opening paragraph, which lists the meanings of static and says when globals are created and destroyed, then the lesson itself on static locals. Lesson 19.2 covers new[] and delete[] if arrays from new are unfamiliar.', minutes: 10 },
    ],
    check: [
      'Name the four C++ casts and say what each is for. Why are they preferred to a C-style cast?',
      'What does new do that malloc does not? What goes wrong if you free memory from new with free, or release an array from new[] with delete?',
      'What are the different meanings of the keyword static in C++? When is a global variable constructed and destroyed, and when is a static local variable?',
    ],
    minutes: [20, 30], level: 'core',
  },
  {
    id: 'cpp-copy-and-rule-of-five', area: 'cpp', title: 'Copying and the rules of three, five and zero',
    plain: 'Copying an object calls its copy constructor or its copy assignment operator. If you do not write them, the compiler generates versions that copy each member in turn, and for a raw pointer member that means copying the address. The rules of three, five and zero say which of the special member functions a class should define for itself.',
    asked: 'As a class with a raw pointer member and the question "what happens when this is copied", or "which special member functions does this class need".',
    read: [
      { label: 'learncpp.com 21.13: Shallow vs. deep copying', url: 'https://www.learncpp.com/cpp-tutorial/shallow-vs-deep-copying/', what: 'The string class that breaks when copied, and the version that does not.', minutes: 15 },
      { label: 'cppreference: The rule of three/five/zero', url: 'https://en.cppreference.com/cpp/language/rule_of_three', what: 'The three short examples, one for each rule. The rule of zero is the one to aim for in your own code.', minutes: 15 },
    ],
    check: [
      'A class owns a buffer through a raw pointer and its destructor deletes the buffer, but it has no copy constructor. What happens when an object is copied and both copies go out of scope?',
      'Which are the five special member functions in the rule of five, and when does the rule of zero apply instead?',
      'What is the difference between copy construction and copy assignment, and which one runs in the statement T b = a; ?',
    ],
    minutes: [35, 45], level: 'core',
  },
  {
    id: 'cpp-move-semantics', area: 'cpp', title: 'Move semantics',
    plain: 'Moving transfers an object\'s resources to another object where copying would duplicate them. It is what makes it cheap to hand a large vector to a container, or to return one from a function when the compiler cannot build it in place. A type supports it by defining a move constructor and a move assignment operator, both of which take an rvalue reference.',
    asked: 'As "what does std::move do", "what state is an object in after it has been moved from", or as writing the move constructor for a small class.',
    read: [
      { label: 'learncpp.com 22.3: Move constructors and move assignment', url: 'https://www.learncpp.com/cpp-tutorial/move-constructors-and-move-assignment/', what: 'The owning class given first copy and then move operations, and the printed output that shows how often the resource is created and destroyed in each version.', minutes: 20 },
      { label: 'Klaus Iglberger: Back to Basics: Move Semantics, part 1 of 2 (CppCon 2019)', url: 'https://www.youtube.com/watch?v=St0MNEU5b0o', what: 'The first 34 minutes: lvalues and rvalues, what std::move is (a cast), and the move constructor written out for a class with an owning pointer member. The move assignment operator is the next 15 minutes, to about 49:30, if you have the time.', minutes: 35 },
    ],
    check: [
      'What does std::move do, and what does it not do?',
      'After b = std::move(a) for two vectors, what may you still do with a?',
      'Describe, line by line, the move constructor of a class that owns a heap buffer through a raw pointer. Why should it be marked noexcept?',
    ],
    minutes: [60, 70], level: 'core',
  },
  {
    id: 'cpp-smart-pointers', area: 'cpp', title: 'Smart pointers',
    plain: 'A smart pointer is an object that owns heap memory and frees it in its destructor. std::unique_ptr is a sole owner. std::shared_ptr lets several owners share one object and frees it when the last owner is gone, and std::weak_ptr refers to a shared object without owning it.',
    asked: 'As "unique_ptr versus shared_ptr", "what does a shared_ptr cost", or "implement a simple unique_ptr".',
    read: [
      { label: 'Arthur O\'Dwyer: Back to Basics: Smart Pointers (CppCon 2019)', url: 'https://www.youtube.com/watch?v=xGDLkt-jBJ4', what: 'The first 34 minutes: unique_ptr and custom deleters, then shared_ptr and its control block, then make_shared.', minutes: 35 },
      { label: 'learncpp.com 22.5: std::unique_ptr', url: 'https://www.learncpp.com/cpp-tutorial/stdunique_ptr/', what: 'Passing a unique_ptr into a function and returning one from a function.', minutes: 15 },
    ],
    check: [
      'Why can a unique_ptr not be copied, and how do you hand one to a function that should take over ownership?',
      'What does a shared_ptr store besides the pointer to the object, and what does copying one cost?',
      'Two objects hold shared_ptrs to each other. What goes wrong, and what fixes it?',
    ],
    minutes: [55, 65], level: 'core',
  },
  {
    id: 'cpp-virtual-dispatch', area: 'cpp', title: 'Virtual functions',
    plain: 'A virtual function is one whose implementation is chosen at run time from the actual type of the object, not from the type of the pointer or reference used to call it. Compilers implement this with a table of function addresses for each class, usually called the vtable.',
    asked: 'As "how do virtual functions work underneath", "why does a base class need a virtual destructor", or "what does a virtual call cost".',
    read: [
      { label: 'learncpp.com 25.6: The virtual table', url: 'https://www.learncpp.com/cpp-tutorial/the-virtual-table/', what: 'The diagram of three classes, their tables and the hidden pointer in each object. Be able to redraw it.', minutes: 15 },
      { label: 'learncpp.com 25.4: Virtual destructors, virtual assignment, and overriding virtualization', url: 'https://www.learncpp.com/cpp-tutorial/virtual-destructors-virtual-assignment-and-overriding-virtualization/', what: 'The virtual destructor section only.', minutes: 10 },
    ],
    check: [
      'Describe what the compiled code does, step by step, for a call to a virtual function through a base-class pointer.',
      'You delete a derived object through a base-class pointer and the base destructor is not virtual. What happens?',
      'What does a virtual call cost compared with an ordinary call, and where does most of that cost come from in a tight loop?',
    ],
    minutes: [30, 40], level: 'core',
  },
  {
    id: 'cpp-vector-and-containers', area: 'cpp', title: 'std::vector and the standard containers',
    plain: 'std::vector keeps its elements in one contiguous block on the heap and replaces that block with a larger one as it fills. The other standard containers give up contiguity for something else: std::map is a sorted tree, std::unordered_map is a hash table, and std::list is a chain of separately allocated nodes.',
    asked: 'As "how does a vector grow, and what does push_back cost", "what is iterator invalidation", "map or unordered_map", or "implement a simple vector".',
    read: [
      { label: 'learncpp.com 16.10: std::vector resizing and capacity', url: 'https://www.learncpp.com/cpp-tutorial/stdvector-resizing-and-capacity/', what: 'Length versus capacity, and what a reallocation does. The next lesson, 16.11, covers reserve.', minutes: 20 },
      { label: 'cppreference: Containers library', url: 'https://en.cppreference.com/cpp/container', what: 'The iterator invalidation table, and the one-line description of each container. Reference, not reading: look up the four containers named above.', minutes: 15 },
    ],
    check: [
      'What happens inside a vector when push_back is called and its size equals its capacity? Why is push_back still described as constant time on average?',
      'You hold a reference to an element of a vector and then push_back another element. Is the reference still safe to use?',
      'When would you choose std::map over std::unordered_map, and why is a std::vector often faster than a std::list even when inserting in the middle?',
    ],
    minutes: [40, 50], level: 'core',
  },
  {
    id: 'cpp-templates', area: 'cpp', title: 'Templates',
    plain: 'A template is a pattern from which the compiler generates a separate function or class for each type it is used with, so std::vector<int> and std::vector<std::string> are two different classes produced at compile time. The choice of code is made by the compiler, with nothing looked up while the program runs. Template definitions normally have to be placed in header files.',
    asked: 'As a small writing task such as a generic function or container, or as "templates versus virtual functions: what is decided when, and what does each cost".',
    read: [
      { label: 'learncpp.com 11.7: Function template instantiation', url: 'https://www.learncpp.com/cpp-tutorial/function-template-instantiation/', what: 'How a call turns a template into a real function, once for each type used. Read 11.6 first if templates are new to you.', minutes: 20 },
      { label: 'learncpp.com 13.13: Class templates', url: 'https://www.learncpp.com/cpp-tutorial/class-templates/', what: 'The same idea for a struct or class, and the section on using class templates in multiple files.', minutes: 20 },
    ],
    check: [
      'You call a function template with a type that does not support an operation the template uses. What happens, and when do you find out?',
      'Why do template definitions usually go in header files?',
      'You need one algorithm to work on several types. Compare doing it with a template and with a base class that has virtual functions.',
    ],
    minutes: [45, 55], level: 'core',
  },
  {
    id: 'cpp-undefined-behavior', area: 'cpp', title: 'Undefined behavior',
    plain: 'The C++ standard declares that some operations have undefined behavior, for example reading past the end of an array or using a pointer to an object that no longer exists. The standard places no requirement on what a program does once it has performed one, and compilers are written on the assumption that it never happens.',
    asked: 'As a short snippet and "what does this print", where the right answer is that it is undefined and why. Also as "what causes a segmentation fault".',
    read: [
      { label: 'learncpp.com 1.6: Uninitialized variables and undefined behavior', url: 'https://www.learncpp.com/cpp-tutorial/uninitialized-variables-and-undefined-behavior/', what: 'The definition, and the list of ways a program with undefined behavior can appear to behave.', minutes: 15 },
      { label: 'cppreference: Undefined behavior', url: 'https://en.cppreference.com/cpp/language/ub', what: 'The section "UB and optimization": short examples, each with the machine code a compiler produced, for signed overflow, an out-of-bounds read, an uninitialized value and a null dereference.', minutes: 10 },
    ],
    check: [
      'Signed integer overflow is undefined behavior and unsigned overflow is not. What does that difference allow the compiler to do?',
      'Why is "it printed the right answer when I ran it" not evidence that a program has no undefined behavior?',
      'A program crashes with a segmentation fault. What are the likely causes, and which tools would you use to find the one responsible?',
    ],
    minutes: [30, 40], level: 'core',
  },
  {
    id: 'cpp-threads-and-atomics', area: 'cpp', title: 'Threads, locks and atomics in C++',
    plain: 'The standard library provides std::thread to run a function on a new thread, std::mutex with the wrappers std::lock_guard and std::unique_lock to protect shared data, std::condition_variable to wait for a change of state, and std::atomic for single variables that are safe to share without a lock. In C++ a data race is undefined behavior.',
    asked: 'As a coding task such as a thread-safe queue or counter written in C++, or as "atomic versus mutex". Experienced candidates are also asked what the memory-order arguments mean.',
    read: [
      { label: 'Arthur O\'Dwyer: Back to Basics: Concurrency (CppCon 2020)', url: 'https://www.youtube.com/watch?v=F6Ipn7gCOsY', what: 'The first 38 minutes: starting threads, what a data race is, mutex and lock_guard, then condition_variable, which runs from about 31:45 to 38:10.', minutes: 40 },
      { label: 'cppreference: std::atomic', url: 'https://en.cppreference.com/cpp/atomic/atomic', what: 'The member function list and the example at the bottom. Leave the memory-order parameters at their defaults.', minutes: 10 },
    ],
    check: [
      'Why use std::lock_guard and not call lock and unlock on the mutex yourself?',
      'counter is a std::atomic<int>. Is counter++ safe from two threads? Is if (counter < 10) counter++ safe?',
      'Why does waiting on a std::condition_variable need a std::unique_lock and not a std::lock_guard?',
    ],
    minutes: [55, 65], level: 'core',
  },
];

// ---------- LABS ----------
// Small things to build, one to two hours each (the growable array two to
// three), that make a block stick.
// language: 'python', 'cpp' or 'either'. build: what to build and what "done"
// means. needs: systemsBlocks ids to study first. hardPart: where it gets
// hard, without the solution. Reference solutions and review notes are sealed
// in keys/systems/labs/<lab-id>.md.
export const systemsLabs = [
  {
    id: 'data-race', title: 'Show a data race, then fix it', language: 'either',
    build: 'Write a program in which several threads add to one shared counter and the final total comes out wrong, then a second version that is always right. Done means the broken version loses updates on most runs, the fixed version gives the exact total on twenty runs in a row, and you can explain which two steps of the broken version interleave. In Python, with the default CPython build, a plain counter += 1 loop rarely shows the race. Separate the read from the write: read the counter into a variable, call a function or time.sleep(0), then write the variable plus one back. Lowering sys.setswitchinterval does not make the plain loop fail without that.',
    minutes: [60, 90], needs: ['processes-and-threads', 'data-races-and-locks'],
    hardPart: 'getting the broken version to fail reliably, which depends on your language and how it was built',
  },
  {
    id: 'bounded-queue', title: 'Bounded blocking queue', language: 'either',
    build: 'Write a queue with a fixed capacity, using one lock and condition variables and no ready-made queue class. put waits while the queue is full and get waits while it is empty. Done means that with a capacity of 2, a test with several producer threads and several consumer threads delivers every item exactly once, the queue never holds more than its capacity, and the program exits on ten runs in a row.',
    minutes: [60, 90], needs: ['data-races-and-locks', 'condition-variables-and-semaphores'],
    hardPart: 'what a thread must check after it wakes up, and who has to be woken when the state changes',
  },
  {
    id: 'cache-timing', title: 'Measure what memory order costs', language: 'either',
    build: 'Allocate a block of memory much larger than your CPU\'s caches and time two loops that read the same number of bytes from it: one that walks it in order, and one that jumps by more than a page each step. Done means you have repeatable timings in nanoseconds per read for both, a third measurement at a step of your choosing that you predicted before running it, and a one-paragraph explanation of the numbers.',
    minutes: [60, 90], needs: ['virtual-memory', 'cpu-caches'],
    hardPart: 'making sure the difference you measure comes from memory and not from the loop doing different work',
  },
  {
    id: 'tcp-echo', title: 'TCP echo server and client', language: 'python',
    build: 'Write a server that accepts TCP connections on a local port and sends back whatever each client sends, and a client that sends a message and checks that the same bytes come back. Use the socket module directly, with no framework. Done means the server handles a second client after the first disconnects, a one-megabyte message comes back intact, and the server survives a client that disconnects without warning.',
    minutes: [60, 120], needs: ['file-descriptors-and-io', 'tcp-and-udp', 'tcp-close-and-small-messages', 'sockets'],
    hardPart: 'a single send or receive call is not guaranteed to handle all the bytes you gave it or asked for',
  },
  {
    id: 'unique-ptr', title: 'A minimal owning smart pointer', language: 'cpp',
    build: 'Write a class template that owns one heap object and deletes it when the owner is destroyed, with the small interface std::unique_ptr has: dereference, get, release, reset and a test for empty. Done means it cannot be copied (the attempt fails to compile), it can be moved, and a test type that counts its live instances reports zero at the end with no double delete under AddressSanitizer.',
    minutes: [60, 90], needs: ['cpp-object-lifetime-and-raii', 'cpp-copy-and-rule-of-five', 'cpp-move-semantics', 'cpp-smart-pointers', 'cpp-templates'],
    hardPart: 'move assignment, including an object assigned to itself and a target that already owns something',
  },
  {
    id: 'growable-array', title: 'A small growable array', language: 'cpp',
    build: 'Write a class template that stores elements in one contiguous heap block and grows as elements are appended: push_back, pop_back, indexing, size, capacity and reserve, plus correct copying, moving and destruction. Done means it works with std::string elements, a test type that counts constructions and destructions balances exactly, and reserve never constructs elements that were not pushed.',
    minutes: [120, 180], needs: ['cpp-object-lifetime-and-raii', 'cpp-copy-and-rule-of-five', 'cpp-move-semantics', 'cpp-vector-and-containers', 'cpp-templates'],
    hardPart: 'capacity is memory that holds no objects yet, and the usual way of allocating an array cannot give you that',
  },
];

// ---------- ORAL QUIZZES ----------
// Claude plays the interviewer (say "run a systems quiz"). blocks: the
// systemsBlocks ids the session draws its questions from. minutes: [low, high]
// for the questions; the debrief adds ten to fifteen.
export const systemsQuizzes = [
  {
    id: 'os-memory', title: 'Operating systems and memory',
    blocks: ['processes-and-threads', 'system-calls-and-context-switches', 'file-descriptors-and-io', 'stack-and-heap', 'virtual-memory', 'cpu-caches', 'data-layout-and-alignment', 'number-representation'],
    minutes: [35, 45],
  },
  {
    id: 'concurrency', title: 'Concurrency',
    blocks: ['data-races-and-locks', 'condition-variables-and-semaphores', 'deadlock', 'python-threads-and-the-gil', 'atomics-and-lock-free'],
    minutes: [25, 35],
  },
  {
    id: 'networking', title: 'Networking',
    blocks: ['tcp-and-udp', 'tcp-connection-lifecycle', 'tcp-close-and-small-messages', 'sockets', 'io-multiplexing', 'request-end-to-end'],
    minutes: [25, 35],
  },
  {
    id: 'cpp', title: 'C++',
    blocks: ['cpp-object-lifetime-and-raii', 'cpp-pointers-references-const', 'cpp-casts-allocation-static', 'cpp-copy-and-rule-of-five', 'cpp-move-semantics', 'cpp-smart-pointers', 'cpp-virtual-dispatch', 'cpp-vector-and-containers', 'cpp-templates', 'cpp-undefined-behavior', 'cpp-threads-and-atomics'],
    minutes: [40, 50],
  },
];

// ---------- SOURCES ----------
// Public pages this track was synthesized from, read in December 2026.
// The first group is evidence about the interviews. Only the three firm pages
// are first-party; the forum threads are anonymous and mostly about
// experienced hires, and the guides are from publishers with courses to sell,
// so treat every claim about frequency as weak evidence. The second group is
// the study material the blocks point into. Nothing is quoted, and no question
// in this track is presented as any one firm's question.
export const systemsSources = [
  // what is asked
  { title: 'Hudson River Trading: How to Prepare for Your Software Engineer Interview at HRT (2021 to 2022 campus season; names memory, I/O and process management; internships follow a shortened version). Archived copy, because the live page refuses scripted requests', url: 'https://web.archive.org/web/20260323060400/https://www.hudsonrivertrading.com/hrtbeat/interview-at-hrt/' },
  { title: 'Optiver: Interview tips for Software Engineers (2025; names computer architecture, networking, concurrency and memory management; one of C++, Java or Python)', url: 'https://www.optiver.com/join-us/careers-in-focus/getting-hired/optiver-interview-tips-for-software-engineers/' },
  { title: 'Jane Street: Preparing for a Software Engineering Interview (any language; no mention of systems topics)', url: 'https://www.janestreet.com/preparing-for-a-software-engineering-interview/' },
  { title: 'Blind: path from big tech to quant SWE (2023; one new-graduate account that only some firms asked C++ and operating-system questions)', url: 'https://www.teamblind.com/post/path-from-big-tech-to-quant-swe-68echeg3' },
  { title: 'Blind: how to prepare for HFT intern interviews (2023; fundamentals named, intern C++ questions said to stay shallow)', url: 'https://teamblind.com/post/how-to-prepare-for-hft-intern-interviews-pwddecvv' },
  { title: 'Blind: interviews with several trading firms, what do I study (2023; experienced hire; topic lists)', url: 'https://www.teamblind.com/post/i-have-interviews-with-jump-citadel-hrt-old-mission-what-do-i-study-jrxfgtke' },
  { title: 'Blind: how to break into the low-level HFT space (2023; experienced hire)', url: 'https://www.teamblind.com/post/how-to-break-into-low-level-hft-space-ffcqjlge' },
  { title: 'Blind: how to prepare for the interviews at HFT companies (2021 to 2022; reading recommendations)', url: 'https://www.teamblind.com/post/how-to-prepare-for-the-interviews-at-hft-companies-zteung8d' },
  { title: 'Blind: on-site interview prep for a systems role at a chip maker (2018; operating systems, C and architecture over hard algorithms)', url: 'https://www.teamblind.com/post/nvidia-on-site-interview-prep-inze1uds' },
  { title: 'Aced (formerly Exponent): Quant Developer Interview Guide (prep seller; says intern and new-graduate loops lean on the assessment and data-structure rounds)', url: 'https://www.aced.io/blog/quant-developer-interview-guide' },
  { title: 'techinterview.org: How one trading firm interviews its low-latency engineers (prep site, no sources cited)', url: 'https://www.techinterview.org/post/3233476792/how-tower-research-capital-interviews-engineers/' },
  { title: 'techinterview.org: C++ for Quants (prep site; topic list pitched at mid-level and senior hires)', url: 'https://www.techinterview.org/post/3233474597/cpp-quant-interviews/' },
  { title: 'techinterview.org: Operating Systems Interview Questions (prep site; topic list)', url: 'https://www.techinterview.org/post/3233460386/operating-systems-interview-questions/' },
  { title: 'Quantt: C++ quant interview practice questions (prep seller; states its questions are not verified against any employer)', url: 'https://www.quantt.co.uk/resources/cpp-quant-interview-questions' },
  { title: 'freeCodeCamp: How to land your dream embedded software job (architecture and operating systems over algorithm puzzles)', url: 'https://www.freecodecamp.org/news/how-to-landing-your-embedded-software-dream-job-4ff9674bf1c4/' },
  // what to study from
  { title: 'Arpaci-Dusseau: Operating Systems: Three Easy Pieces (free book; chapters 5, 6, 13, 14, 18, 26, 28, 30 to 33 and 39 are used here)', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/' },
  { title: 'CMU 15-213 Introduction to Computer Systems, Fall 2015 schedule (free lecture slides that follow CS:APP, which is not free)', url: 'https://www.cs.cmu.edu/afs/cs/academic/class/15213-f15/www/schedule.html' },
  { title: 'Beej\'s Guide to Network Programming', url: 'https://beej.us/guide/bgnet/html/split/' },
  { title: 'Ilya Grigorik: High Performance Browser Networking (the first four chapters)', url: 'https://hpbn.co/' },
  { title: 'learncpp.com (lessons from chapters 1, 7, 11 to 13, 15, 16, 21, 22 and 25 are used here)', url: 'https://www.learncpp.com/' },
  { title: 'cppreference.com', url: 'https://en.cppreference.com/cpp' },
  { title: 'C++ Core Guidelines (reference for "what should I write"; section R on resources and C.20 to C.22 on the special member functions)', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines' },
  { title: 'CppCon Back to Basics talks: RAII and the Rule of Zero', url: 'https://www.youtube.com/watch?v=7Qgd9B1KuMQ' },
  { title: 'CppCon Back to Basics talks: Move Semantics, part 1', url: 'https://www.youtube.com/watch?v=St0MNEU5b0o' },
  { title: 'CppCon Back to Basics talks: Smart Pointers', url: 'https://www.youtube.com/watch?v=xGDLkt-jBJ4' },
  { title: 'CppCon Back to Basics talks: Concurrency', url: 'https://www.youtube.com/watch?v=F6Ipn7gCOsY' },
  { title: 'Scott Meyers: CPU Caches and Why You Care', url: 'https://www.youtube.com/watch?v=WDIkqP4JbkE' },
  { title: 'Latency Numbers Every Programmer Should Know (figures from about 2012; the orders of magnitude still hold)', url: 'https://gist.github.com/jboner/2841832' },
  { title: 'Ulrich Drepper: What Every Programmer Should Know About Memory (long; sections 3 and 6 for anyone who wants depth on caches)', url: 'https://people.freebsd.org/~lstewart/articles/cpumemory.pdf' },
  { title: 'Eric Raymond: The Lost Art of Structure Packing', url: 'http://www.catb.org/esr/structure-packing/' },
  { title: 'Jeff Preshing: An Introduction to Lock-Free Programming', url: 'https://preshing.com/20120612/an-introduction-to-lock-free-programming/' },
  { title: 'alex/what-happens-when', url: 'https://github.com/alex/what-happens-when' },
  { title: 'Python documentation: Socket programming guide (the sockets HOWTO)', url: 'https://docs.python.org/3/howto/sockets.html' },
  { title: 'Python documentation: threading', url: 'https://docs.python.org/3/library/threading.html' },
  { title: 'Python documentation: Library and Extension FAQ (the questions on threads and the global interpreter lock)', url: 'https://docs.python.org/3/faq/library.html' },
  { title: 'Python documentation: Python support for free threading, used to check the key for the block on Python threads', url: 'https://docs.python.org/3/howto/free-threading-python.html' },
  { title: 'Vincent Bernat: Coping with the TCP TIME-WAIT state on busy Linux servers', url: 'https://vincent.bernat.ch/en/blog/2014-tcp-time-wait-state-linux' },
  { title: 'Marc Brooker: It\'s always TCP_NODELAY. Every damn time.', url: 'https://brooker.co.za/blog/2024/05/09/nagle.html' },
  { title: 'The Floating-Point Guide (floating-point-gui.de)', url: 'https://floating-point-gui.de/' },
  { title: 'Bjarne Stroustrup: C++ Style and Technique FAQ', url: 'https://www.stroustrup.com/bs_faq2.html' },
  { title: 'Linux man-pages: epoll(7), used to check the key for the block on serving many connections', url: 'https://man7.org/linux/man-pages/man7/epoll.7.html' },
  { title: 'RFC 9293: Transmission Control Protocol, used to check the keys for the TCP blocks', url: 'https://www.rfc-editor.org/rfc/rfc9293.html' },
];
