# INTERVIEWER KEY: System calls and context switches (systems block, operating systems)

Sealed. Read privately before a quiz that includes `system-calls-and-context-switches`. Level: core.
Interviewers use this block to see whether the candidate has a picture of the boundary between a program and
the kernel.

## QUESTION 1
> Your program calls read on a file. What happens between that call and the bytes arriving in your buffer?

**A strong answer at this level contains:**
- The library wrapper puts the system call number and the arguments in registers and executes a trap
  instruction (`syscall` on x86-64).
- The CPU switches to kernel mode and to the thread's kernel stack, and jumps to a handler whose address the
  kernel registered at boot. The user registers are saved.
- The kernel checks the descriptor and the buffer address. If the data is already in memory (the page cache)
  it copies the bytes into the user buffer. If not, it starts a disk read, marks the thread blocked and runs
  another thread; an interrupt from the device later makes this thread runnable again.
- The kernel returns from the trap: back to user mode, with the number of bytes read as the return value.

**Usual wrong or shallow answers:**
- "read is a function call into the operating system", with no change of privilege mentioned.
- "The program reads the disk." User code cannot reach the device.
- Treating every system call as a switch to another process. A system call changes mode; another thread runs
  only if this one blocks or is preempted.

**Push with:**
1. "Why can the program not jump into kernel code directly?" (User mode cannot execute privileged
   instructions or touch kernel memory. A trap can only land on entry points the kernel chose, so the
   program cannot decide which kernel code runs.)
2. "Why does a system call cost more than a function call?" (The mode switch, saving and restoring
   registers, argument checks, and disturbance to the caches. Roughly a hundred nanoseconds to a microsecond
   against a few nanoseconds. It is why programs buffer I/O.)

## QUESTION 2
> What is saved and restored in a context switch, and why does a switch cost more than the time it takes to
> save the registers?

**A strong answer at this level contains:**
- Saved: the outgoing thread's registers (general-purpose, program counter, stack pointer, floating-point
  state), into a kernel structure for that thread. The incoming thread's saved registers are loaded and the
  kernel stack is switched.
- If the next thread belongs to a different process, the page-table pointer changes too, so the address
  space changes.
- The indirect cost is the larger part: the new thread's data is not in the CPU caches, the TLB entries for
  the old process are no use to it, and branch prediction has to warm up again. The switch itself is around
  a microsecond; running cold afterwards can cost much more.

**Usual wrong or shallow answers:**
- "It saves the process's memory."
- Only the direct cost, with nothing about caches or the TLB.
- Confusing a context switch with a function call or with a system call.

**Push with:**
1. "Is switching between two threads of one process cheaper than between two processes?" (Yes. Same page
   tables, so the address space and the TLB contents stay valid.)
2. "Why would a latency-sensitive program pin a thread to a core and let it spin and not sleep?" (To avoid
   being descheduled, the wake-up delay and the cold caches. The price is a whole core. Sensible reasoning
   is enough; this is not required knowledge.)

## QUESTION 3
> How does the operating system get control back from a thread that is stuck in an infinite loop?

**A strong answer at this level contains:**
- A hardware timer interrupts the CPU every few milliseconds; the kernel programs it at boot. An interrupt
  forces the CPU into the kernel's handler whatever the user code was doing.
- In the handler the scheduler can decide to stop the looping thread and run another. This is preemption.
- Without a timer (cooperative scheduling) the kernel would regain control only when the program made a
  system call or faulted.

**Usual wrong or shallow answers:**
- "The operating system is watching the program." While the program runs on a core, the kernel is not
  running on it.
- "The loop will make a system call eventually."

**Push with:**
1. "What is the difference between an interrupt and a system call?" (An interrupt is asynchronous and comes
   from hardware. A system call is a trap caused deliberately by the instruction being executed. Both enter
   the kernel through a table of handlers.)
2. "What does the scheduler have to decide at that moment?" (Which runnable thread goes next and for how
   long. Any sensible mention of fairness or priority is enough.)

## GRADING THIS BLOCK
- **Solid:** describes the trap into the kernel and back, names caches or the TLB as the real cost of a
  switch, and knows the timer interrupt.
- **Shaky:** knows the words "kernel mode" and "context switch" but cannot say what changes, or gives only
  the register-saving cost.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
