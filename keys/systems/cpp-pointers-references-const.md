# INTERVIEWER KEY: Pointers, references and const (systems block, C++)

Sealed. Read privately before a quiz that includes `cpp-pointers-references-const`. Level: core. Asked early
and quickly. Interviewers expect brisk, exact answers here and move on.

## QUESTION 1
> When would you give a function a pointer parameter and when a reference?

**A strong answer at this level contains:**
- A reference when the argument must exist: it cannot be null, needs no check, and reads cleanly at the
  call. `const T&` to read something that is expensive to copy, `T&` for a value the function changes for
  the caller.
- A pointer when "no object" is a valid argument, when the function works with arrays or C interfaces, or
  when it needs to be pointed at something else later.
- Neither says anything about ownership. A raw pointer or reference parameter means "I use it, I do not own
  it"; handing over ownership is done with a `std::unique_ptr` passed by value.
- A reference is usually implemented as a pointer, so there is no difference in cost.

**Usual wrong or shallow answers:**
- "References are faster."
- "Pointers are for heap objects and references for stack objects."
- "A reference is a copy."

**Push with:**
1. "Can a reference dangle?" (Yes: a reference to a local returned from a function, to a vector element
   after the vector reallocated, or to a temporary that has been destroyed.)
2. "What does `int& r = x; r = y;` do?" (It assigns y's value to x. A reference cannot be re-bound.)

## QUESTION 2
> A function needs to read a large vector without changing it. How should the parameter be declared, and
> what would passing it by value cost?

**A strong answer at this level contains:**
- `const std::vector<T>& v`. Only an address is passed, the function can be called with temporaries and with
  const vectors, and the compiler rejects any attempt to modify it.
- By value, the vector's copy constructor runs: a new heap block and a copy of every element, on every call,
  O(n) in time and memory. (If the caller passes a temporary it is moved and not copied.)
- Small cheap types (an int, a double, a pointer) are passed by value.

**Usual wrong or shallow answers:**
- "Pass a pointer." It works, but it can be null and is clumsier to call; ask why not a reference.
- "Pass by value, the compiler removes the copy." Not when the argument is a named variable.
- `std::vector<T>& v` without const, which cannot accept temporaries or const vectors and tells the reader
  the function modifies it.

**Push with:**
1. "The function wants to keep its own copy of the vector in a member. How would you take the parameter
   then?" (By value, then `std::move` it into the member: one copy when the caller passes a named vector,
   none when it passes a temporary.)
2. "What does const promise here, and can it be got round?" (That this function will not modify the vector
   through this reference. The vector can still change through another name. `const_cast` removes it, and
   modifying an object that was itself declared const is undefined behavior.)

## QUESTION 3
> What is the difference between a pointer to const and a const pointer?

**A strong answer at this level contains:**
- `const int* p` is a pointer to const: the int cannot be modified through p, and p itself can be pointed
  elsewhere.
- `int* const p` is a const pointer: p cannot be pointed elsewhere and must be initialized, and the int can
  be modified through it.
- `const int* const p` is both.
- Read the declaration from right to left: "p is a const pointer to an int".

**Usual wrong or shallow answers:**
- Swapping the two.
- "`const int*` means the int is a constant." It may not be; only access through this pointer is read-only.

**Push with:**
1. "Can you assign an `int*` to a `const int*`? And the other way round?" (Yes, implicitly. The other way
   needs a `const_cast`.)
2. "What does const after a member function's parameter list mean?" (The function does not modify the
   object, so it can be called on const objects.)

## GRADING THIS BLOCK
- **Solid:** chooses by nullability and intent, gives the copy cost of pass-by-value in terms of allocation
  and elements, and reads both const declarations correctly.
- **Shaky:** knows the syntax but explains the choice by speed, or swaps the two const forms.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
