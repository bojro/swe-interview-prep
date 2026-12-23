# INTERVIEWER KEY: Smart pointers (systems block, C++)

Sealed. Read privately before a quiz that includes `cpp-smart-pointers`. Level: core. "Implement a simple
unique_ptr" is a reported coding question; the `unique-ptr` lab is that question. These are the oral ones.

## QUESTION 1
> Why can a unique_ptr not be copied, and how do you hand one to a function that should take over ownership?

**A strong answer at this level contains:**
- A `unique_ptr` is the sole owner and its destructor deletes the object. Two copies would each delete it,
  so the copy constructor and copy assignment are deleted, and an attempted copy fails to compile.
- To hand over ownership, the function takes a `std::unique_ptr<T>` by value and the caller passes
  `std::move(p)`. Afterwards the caller's p is null and the function's parameter owns the object.
- A function that only uses the object should take a `T&` or `T*` and not the smart pointer.
- With the default deleter a `unique_ptr` is the size of a raw pointer and costs nothing extra to
  dereference.

**Usual wrong or shallow answers:**
- "Pass it by reference to transfer ownership." Nothing is transferred.
- "Use a shared_ptr", to make the compile error go away.

**Push with:**
1. "How do you return a `unique_ptr` from a function?" (By value, with a plain `return p;`. It is moved or
   constructed in place.)
2. "What is the difference between `release()` and `reset()`?" (`release` gives up ownership and returns the
   raw pointer without deleting anything, so the caller is now responsible. `reset` deletes the current
   object and optionally takes a new pointer.)

## QUESTION 2
> What does a shared_ptr store besides the pointer to the object, and what does copying one cost?

**A strong answer at this level contains:**
- Two pointers: one to the object and one to a control block on the heap. The control block holds the count
  of owning pointers, the count of weak pointers and the deleter.
- Copying increments the owner count and destroying decrements it. At zero the object is destroyed. The
  counts are updated atomically, which costs more than an ordinary increment and makes cores contend when
  many threads copy the same pointer.
- The count is safe to use from several threads: each thread may copy and destroy its own shared_ptr to
  the same object. Two things get no protection. One is the object pointed to. The other is a single
  shared_ptr variable that one thread reassigns while another reads it, which needs a mutex or
  `std::atomic<std::shared_ptr<T>>`.
- `std::make_shared` puts the object and the control block in one allocation.

**Usual wrong or shallow answers:**
- "The count is stored inside the pointer." It has to be shared, so it lives in a separate block.
- "Copying is free" or "the same as a raw pointer".
- "A shared_ptr makes the object thread-safe."

**Push with:**
1. "Why prefer `std::make_shared<T>()` to `std::shared_ptr<T>(new T)`?" (One allocation in place of two, and
   the object sits next to its counts in memory.)
2. "What happens if you construct two shared_ptrs from the same raw pointer?" (Two separate control blocks,
   each of which will delete the object: a double delete.)

## QUESTION 3
> Two objects hold shared_ptrs to each other. What goes wrong, and what fixes it?

**A strong answer at this level contains:**
- Each object keeps the other's owner count at one or more. When the last outside pointer goes away the
  counts never reach zero, neither destructor runs, and the memory and anything else they hold is leaked.
  Nothing crashes.
- The fix is to make one direction a `std::weak_ptr`, usually the pointer that goes back from a child to its
  parent. A weak pointer does not count as an owner.
- To use the object behind a weak pointer, call `lock()`, which returns a `shared_ptr` that is empty if the
  object has gone.

**Usual wrong or shallow answers:**
- "It crashes" or "double free".
- "The runtime detects the cycle." There is no garbage collector.

**Push with:**
1. "Why can a `weak_ptr` not be dereferenced directly?" (The object could be destroyed at any moment by its
   last owner. `lock()` hands back an owner that keeps it alive while it is being used.)
2. "Could you avoid the cycle without weak_ptr?" (Yes: one object owns the other through a `unique_ptr`, and
   the pointer back is a raw, non-owning pointer.)

## GRADING THIS BLOCK
- **Solid:** sole ownership as the reason copying is deleted, the control block and atomic counts, and the
  cycle with weak_ptr as the fix.
- **Shaky:** uses both pointers correctly but cannot say what a shared_ptr stores or costs.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
