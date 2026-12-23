# INTERVIEWER KEY: Undefined behavior (systems block, C++)

Sealed. Read privately before a quiz that includes `cpp-undefined-behavior`. Level: core. Interviewers use
snippets here. The mark of a prepared candidate is saying "that is undefined" and why, where an unprepared
one predicts an output.

## QUESTION 1
> Signed integer overflow is undefined behavior and unsigned overflow is not. What does that difference
> allow the compiler to do?

**A strong answer at this level contains:**
- Unsigned arithmetic is defined to wrap around. Signed overflow is undefined, so the compiler may assume it
  never happens.
- That lets it treat `x + 1 > x` as always true for a signed x and delete the test; assume a loop with a
  signed counter does not wrap, so it can compute the number of iterations and vectorize; and simplify `(x *
  2) / 2` to x.
- The practical consequence: an overflow check written after the addition, such as `if (a + b < a)` for a
  positive b, is rewritten by the optimizer to `b < 0` and never fires. The check has to be made before
  the operation.

**Usual wrong or shallow answers:**
- "Signed overflow wraps to a negative number." It may in one build; it cannot be relied on.
- "It throws" or "it crashes".

**Push with:**
1. "So how do you test safely whether a + b would overflow, for two ints?" (Before adding: for positive b,
   compare a against `INT_MAX - b`, and similarly for negative b. Or do the sum in a wider type, or use the
   compiler's checked-add builtin.)
2. "Which tool reports signed overflow when the program runs?" (UndefinedBehaviorSanitizer,
   `-fsanitize=undefined`.)

## QUESTION 2
> Why is "it printed the right answer when I ran it" not evidence that a program has no undefined behavior?

**A strong answer at this level contains:**
- Undefined behavior allows any outcome, and the expected output is one of them. What happens depends on
  things outside the source: which bytes happen to follow the array, the compiler, its version, the
  optimization level, unrelated changes elsewhere.
- The compiler optimizes on the assumption that undefined behavior does not occur, so the damage can show
  somewhere other than the faulty line, or only in an optimized build.
- A passing run therefore shows what one build did once. Better evidence comes from running the tests under
  AddressSanitizer and UndefinedBehaviorSanitizer and compiling with warnings on, and that is still testing
  and not proof.

**Usual wrong or shallow answers:**
- "Undefined means random, so if the output is steady it is fine."
- "If it works with my compiler it is correct."
- "Undefined behavior always crashes."

**Push with:**
1. "Give an example of a bug that works in a debug build and fails in a release build." (An uninitialized
   variable that happened to be zero; an out-of-bounds read; an overflow check the optimizer removed; a data
   race.)
2. "What is the difference between undefined and implementation-defined behavior?" (Implementation-defined
   means the compiler must pick a behavior and document it, such as the size of int. Undefined means there
   are no requirements at all.)

## QUESTION 3
> A program crashes with a segmentation fault. What are the likely causes, and which tools would you use to
> find the one responsible?

**A strong answer at this level contains:**
- A segmentation fault means the process touched an address it has no mapping for, or in a way the mapping
  forbids, and the kernel sent it a signal.
- Likely causes: dereferencing a null or uninitialized pointer; using a dangling pointer (after free, into a
  dead stack frame, or an iterator invalidated by a reallocation); an index far enough out of bounds to
  leave mapped memory; stack overflow from deep recursion; writing to read-only memory such as a string
  literal; heap corruption or a double free, which shows up later inside the allocator, as a segmentation
  fault or as an abort with a message from the allocator.
- Tools: a debugger (gdb or lldb) on the program or its core dump, for the backtrace of where it died;
  AddressSanitizer (`-fsanitize=address -g`), which reports the first bad access together with where the
  memory was allocated and freed; valgrind when the program cannot be rebuilt (Linux; it does not run on
  recent Macs).
- The crash site is often far from the bug, because the corruption happened earlier.

**Usual wrong or shallow answers:**
- "Out of memory."
- "A null pointer", and nothing else.
- "Add print statements", as the only tool.

**Push with:**
1. "The backtrace shows the crash inside free. What does that suggest?" (The heap was corrupted earlier: a
   write past the end of a block that damaged the allocator's records, or a double free. AddressSanitizer
   will show the first bad write.)
2. "Why does reading one element past the end of an array usually not cause a segmentation fault?"
   (Protection works a page at a time. The next few bytes are still inside a mapped page, so the read
   silently returns some other data.)

## GRADING THIS BLOCK
- **Solid:** one concrete optimization the compiler makes from signed overflow, why a passing run proves
  little, and four causes of a crash with AddressSanitizer or a debugger.
- **Shaky:** knows the phrase and predicts outputs anyway, or names only the null pointer.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
