# INTERVIEWER KEY: The stack and the heap (systems block, memory and CPU caches)

Sealed. Read privately before a quiz that includes `stack-and-heap`. Level: core. Asked of everyone,
including candidates who only write Python. For a Python-only candidate accept "objects live on the heap and
the stack holds references" in question 1.

## QUESTION 1
> Where do a function's local variables live, where does memory from malloc or new live, and when is each
> released?

**A strong answer at this level contains:**
- Local variables, parameters and the return address are in the function's stack frame, released
  automatically when the function returns (the stack pointer moves back).
- Memory from malloc or new is on the heap and lives until free or delete is called on it, or until the
  process exits. In a managed language the garbage collector frees it when nothing refers to it.
- Each thread has its own stack with a fixed maximum size: 8 MB by default on Linux, 1 MB on Windows, and
  on macOS 8 MB for the main thread and 512 KB for the others. "A few megabytes" is enough. The heap is
  shared by all the threads of the process.

**Usual wrong or shallow answers:**
- "Small things go on the stack and big things on the heap" as the rule. Lifetime decides, not size.
- "The heap is the heap data structure."
- "Global variables are on the heap." They are in a static data area and live for the whole program.

**Push with:**
1. "Where does a global variable live?" (In the program's static data area, for the life of the program.)
2. "What is a stack overflow and what usually causes it?" (The stack grows past its limit, from very deep or
   infinite recursion or a very large local array. The access hits an unmapped guard page and the process is
   killed.)

## QUESTION 2
> Why is allocating on the stack faster than allocating on the heap?

**A strong answer at this level contains:**
- Stack allocation is one adjustment of the stack pointer by an amount the compiler worked out in advance,
  and freeing is the reverse. There is no search and no bookkeeping.
- A heap allocator has to find a free block of a suitable size, update its records, cope with several
  threads allocating at once, and sometimes ask the kernel for more memory. Freeing has to return the block
  and may merge it with neighbours.
- The top of the stack is almost always in the CPU cache because it was just used. A heap block can be
  anywhere.

**Usual wrong or shallow answers:**
- "The stack is in faster memory" or "in the CPU". It is the same RAM.
- "Every heap allocation is a system call." Usually the allocator reuses memory it already holds.

**Push with:**
1. "If the stack is so cheap, why not put everything on it?" (A stack object dies when its function returns,
   its size has to be fixed and modest, and the stack is small.)
2. "What is fragmentation?" (Free memory split into pieces that are each too small for a request even though
   the total would be enough.)

## QUESTION 3
> A function returns the address of one of its local variables. What happens when the caller uses it?

**A strong answer at this level contains:**
- The frame is released when the function returns, so the pointer is dangling.
- The memory is still mapped, so reading through a real stack address does not crash. It gives whatever is
  there: often the old value at first, then garbage once another call has reused that part of the stack.
  Writing through it corrupts some other function's variables or return address.
- In C and C++ this is undefined behavior, and compilers usually warn about it.
- A bonus that depends on the compiler: GCC replaces a directly returned address of a local with a null
  pointer, so with GCC the first use crashes. Clang returns the real address and the read appears to work.
  Both are allowed, because the behavior is undefined.
- The fixes: return the value itself, allocate on the heap and hand over ownership, or have the caller pass
  in the storage.

**Usual wrong or shallow answers:**
- "It crashes" or "segmentation fault", stated as certain.
- "It works, the value is still there."
- "The compiler copies it for you."

**Push with:**
1. "Why might this appear to work in a quick test?" (Nothing has overwritten the old frame yet.)
2. "Name two other ways to end up with a dangling pointer." (Use after free or delete; a pointer or iterator
   into a vector that has since reallocated; a reference to a temporary that has been destroyed.)

## GRADING THIS BLOCK
- **Solid:** ties each region to a lifetime, explains the speed difference by what the allocator has to do,
  and says the dangling pointer is undefined and may appear to work.
- **Shaky:** can define both regions but explains speed by "the stack is faster memory", or is sure the
  dangling read crashes.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
