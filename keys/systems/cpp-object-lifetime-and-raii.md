# INTERVIEWER KEY: Object lifetime and RAII (systems block, C++)

Sealed. Read privately before a quiz that includes `cpp-object-lifetime-and-raii`. Level: core. The
foundation for every other C++ block. A candidate who cannot say when destructors run will not get through
copying, moving or smart pointers.

## QUESTION 1
> What is RAII, and what problem does it solve that a matching pair of acquire and release calls does not?

**A strong answer at this level contains:**
- RAII (resource acquisition is initialization) ties a resource to an object's lifetime: the constructor
  acquires it and the destructor releases it.
- Destructors of local objects run automatically when the scope is left, by any route: reaching the end, an
  early return, or an exception passing through. The release therefore happens on every path.
- With a hand-written acquire and release pair, every early return and every call that might throw between
  the two needs its own release. One missed path is a leak, or a lock that is never unlocked.
- Examples: `std::vector` and `std::string` for memory, `std::unique_ptr`, `std::lock_guard` for a mutex,
  `std::fstream` for a file.

**Usual wrong or shallow answers:**
- "RAII is garbage collection" or "RAII means smart pointers".
- "Initialize variables where you declare them."
- The definition with nothing about early returns or exceptions.

**Push with:**
1. "How is this different from a finally block, or Python's with statement?" (The goal is the same. With
   RAII the type carries the cleanup and nothing is written where the object is used, so it cannot be
   forgotten.)
2. "What if releasing the resource can fail?" (A destructor should not throw. Since C++11 destructors are
   noexcept by default, so an exception that leaves one ends the program with std::terminate, whether or
   not another exception is being handled. Offer an explicit close function for callers who need to see
   the error, and let the destructor do its best.)
3. "What are the three exception-safety guarantees?" (Basic: if an operation throws, nothing is leaked and
   every object is still valid, though its value may have changed. Strong: if it throws, the state is as
   it was before the call. No-throw: it never throws, which is what destructors, swaps and move operations
   should offer. RAII is what makes the basic guarantee cheap to give. The three names with one line each
   are enough.)

## QUESTION 2
> A function creates three local objects and then throws an exception. Which destructors run, and in what
> order?

**A strong answer at this level contains:**
- All three, in the reverse of the order they were constructed. This is stack unwinding, and it continues
  outward through the callers until a matching catch is found. If nothing catches the exception at all,
  the program terminates, and whether the stack is unwound first is implementation-defined.
- Only objects whose constructors finished are destroyed. If the exception came out of the third object's
  constructor, only the first two are destroyed.
- Anything created with new and held only by a raw pointer is not destroyed, which is the argument for RAII.

**Usual wrong or shallow answers:**
- "None, the function exits at once."
- "In the order they were created."
- "The catch block has to delete them."

**Push with:**
1. "What if one of those destructors throws while this unwinding is going on?" (The program is terminated.)
2. "The function had also done `int* p = new int[100];` before the throw. What happens to that memory?" (It
   leaks. A `std::vector<int>` or a `std::unique_ptr<int[]>` would have freed it.)

## QUESTION 3
> When does the destructor run for a local variable, for an object created with new, and for a member of
> another object?

**A strong answer at this level contains:**
- Local variable: at the end of its enclosing block, in reverse order of declaration, whichever way the
  block is left.
- Object created with new: only when delete is called on it, or by the destructor of a smart pointer that
  owns it. If neither happens it is never destroyed.
- Member: when the object that contains it is destroyed. The containing class's destructor body runs first,
  then the members are destroyed in reverse order of declaration, then the base classes.

**Usual wrong or shallow answers:**
- "When it is no longer used." That is garbage-collection thinking.
- "Members are destroyed before the destructor body runs."
- "delete is called automatically at the end of the function."

**Push with:**
1. "In what order are members constructed, and does the order written in the constructor's initializer list
   change it?" (In the order they are declared in the class. The initializer list's order has no effect.)
2. "`const char* p = std::string("x").c_str();` When is the temporary string destroyed?" (At the end of that
   statement, so p is left dangling.)

## GRADING THIS BLOCK
- **Solid:** RAII explained through early returns and exceptions, reverse-order destruction during
  unwinding, and the three lifetimes in question 3.
- **Shaky:** can define RAII but not say what it protects against, or is unsure which destructors run when
  an exception is thrown.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
