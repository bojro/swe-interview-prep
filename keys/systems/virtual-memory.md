# INTERVIEWER KEY: Virtual memory and paging (systems block, memory and CPU caches)

Sealed. Read privately before a quiz that includes `virtual-memory`. Level: core. The most commonly reported
operating-systems topic for these roles. The usual failure is to confuse a TLB miss with a page fault.

## QUESTION 1
> Two processes each read address 0x1000 and get different values. How is that possible?

**A strong answer at this level contains:**
- 0x1000 is a virtual address. Each process has its own page table, and the same virtual page is mapped to a
  different physical frame in each process (or to none).
- The CPU's memory-management unit translates every address through the current process's page table. The
  kernel switches page tables when it switches processes.
- Why have it: isolation (a process has no way to name another's memory), a simple private address space for
  each program, and the freedom to share pages, map files and hand out more virtual memory than there is
  RAM.

**Usual wrong or shallow answers:**
- "The operating system copies memory in and out on every switch."
- "Each process has its own RAM."
- Describing only swap ("virtual memory is using the disk as extra RAM").

**Push with:**
1. "Can two processes map the same physical page? When is that useful?" (Yes: the code of a shared library,
   shared memory used for communication, and parent and child after fork until one writes.)
2. "What does a page table entry hold besides the frame number?" (A present bit, permission bits for read,
   write and execute, a user or kernel bit, and accessed and dirty bits.)
3. "What does mmap do, and how do two processes use it to share data?" (It maps a file, or anonymous
   memory, into the process's address space, so the contents are read and written as ordinary memory and
   pages are loaded by page faults on first touch. Two processes that map the same file or the same named
   shared-memory object with a shared mapping get the same physical pages. A write by one is seen by the
   other with no system call and no copy, which is why it is the fastest way to pass data between
   processes on one machine. They still need their own synchronization.)

## QUESTION 2
> Walk through what happens when a program reads a memory address, including the case where the translation
> is not in the TLB.

**A strong answer at this level contains:**
- The address splits into a virtual page number and an offset within the page (12 bits of offset for 4 KB
  pages).
- The CPU looks the page number up in the TLB. On a hit it has the frame number and permissions at once,
  forms the physical address from frame plus offset, and reads it through the data caches.
- On a TLB miss the page table is walked. On x86-64 and ARM the hardware does this itself through a table of
  several levels, which costs up to four extra memory reads; the result is put in the TLB and the access
  continues.
- If the walk finds no valid entry, or the permissions forbid the access, the CPU raises a page fault and
  the kernel takes over.

**Usual wrong or shallow answers:**
- "The operating system translates every address." That would be far too slow; the hardware translates, and
  the kernel only builds the tables and handles faults.
- Treating a TLB miss and a page fault as the same thing. A TLB miss is routine and the page is usually in
  memory. A fault means the page table has no usable mapping.
- Confusing the TLB with the data cache.

**Push with:**
1. "Why are page tables built in several levels?" (One flat table covering a 48-bit address space would be
   enormous. With levels, only the parts of the address space in use need tables.)
2. "Why can a program that jumps around a very large array be slow even when all of it is in RAM?" (The TLB
   covers a limited number of pages, so most accesses miss it and pay for a table walk, on top of the cache
   misses. Larger pages reduce this.)

## QUESTION 3
> What is a page fault? Give one case where the program carries on normally afterwards and one where it is
> killed.

**A strong answer at this level contains:**
- A page fault is an exception the CPU raises when the translation for an address is missing or does not
  permit the access. The kernel's handler runs.
- Carries on normally: the first touch of newly allocated memory (the kernel finds a free frame, zeroes it
  and maps it); a page of the program or of a mapped file that has not been loaded yet, or one that was
  swapped out, which has to be read from disk; a write to a page shared copy-on-write after fork. The kernel
  fixes the mapping and restarts the instruction, and the program never knows.
- Killed: the address is not in any region the process has mapped (a null or wild pointer), or the access
  breaks the permissions (writing to read-only memory). The kernel sends a segmentation fault signal.

**Usual wrong or shallow answers:**
- "A page fault is a crash."
- "It means the machine is out of memory."
- Knowing only the swapped-out case.

**Push with:**
1. "A program allocates a gigabyte and the allocation returns at once, with the process's memory use barely
   changed. Why?" (Only address space was reserved. Physical frames are assigned on first touch, one page
   fault at a time.)
2. "What is the difference in cost between a fault that needs the disk and one that does not?" (Without the
   disk, around a microsecond. With it, the thread sleeps for a disk read: about a hundred microseconds on
   an SSD, milliseconds on a spinning disk.)
3. "What are swapping and thrashing?" (When RAM runs short the kernel writes pages that have not been used
   lately to a swap area on disk and gives their frames to someone else; touching such a page later is a
   fault that reads it back. Thrashing is when the running programs need more memory than there is, so
   pages are swapped out and faulted back in continuously and the machine spends its time on disk reads
   and not on work. A latency-sensitive system keeps swap off or locks its memory so this cannot happen.)

## GRADING THIS BLOCK
- **Solid:** per-process page tables, the walk through TLB hit, TLB miss and fault in the right order, and
  one harmless and one fatal kind of fault.
- **Shaky:** can define virtual memory but merges the TLB miss and the page fault, or thinks every fault is
  an error.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
