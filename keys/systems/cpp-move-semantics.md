# INTERVIEWER KEY: Move semantics (systems block, C++)

Sealed. Read privately before a quiz that includes `cpp-move-semantics`. Level: core. The single most
commonly listed modern-C++ topic in the sources. "std::move moves the object" is the answer to listen for.

## QUESTION 1
> What does std::move do, and what does it not do?

**A strong answer at this level contains:**
- `std::move` is a cast. It turns its argument into an rvalue reference and generates no code of its own.
- The effect is on overload resolution: the move constructor or move assignment operator is now chosen, if
  the type has one, and that function does the transfer.
- It does not move anything by itself, and it does not guarantee that a move happens. If the type has no
  move operations, or the object is const, the copy is chosen silently.

**Usual wrong or shallow answers:**
- "It moves the object" or "it moves the memory".
- "It destroys the source."
- "It makes the code faster", for a type where moving and copying are the same thing (an int, a struct of
  ints).

**Push with:**
1. "`const std::string s = ...; auto t = std::move(s);` What happens?" (A copy. The move constructor cannot
   take a const object, so the copy constructor is chosen.)
2. "Should you write `return std::move(local);`?" (No. Returning a local by name already moves it or
   constructs it in place, and the explicit `std::move` prevents the in-place construction.)
3. "What is the difference between an lvalue and an rvalue, and where does `std::forward` come in?" (An
   lvalue has a name or an address and outlives the expression: a variable, `v[0]`, `*p`. An rvalue is a
   temporary or something marked with `std::move`, which nobody will use again, so its contents may be
   taken. A `T&&` parameter binds only to rvalues, which is how the move constructor gets chosen. Inside
   the function the parameter has a name and is an lvalue again, so it has to be moved once more to pass it
   on. `std::forward` is used in templates to pass an argument on as whatever it arrived as, lvalue or
   rvalue. Knowing the name and that purpose is enough at this level.)

## QUESTION 2
> After b = std::move(a) for two vectors, what may you still do with a?

**A strong answer at this level contains:**
- a is in a valid but unspecified state. It may be destroyed, assigned a new value, and have any function
  called on it that has no precondition: `clear()`, `size()`, `empty()`.
- Its contents may not be assumed. Do not read elements or call `front()` without checking the size.
- In practice a is empty after either a move construction or a move assignment. The standard's wording for
  both is only "valid but unspecified". Move construction has to take constant time and keep iterators
  valid, which leaves an empty source as the only practical result, but no sentence promises it, and move
  assignment between vectors with unequal allocators can leave elements behind. Code that wants to reuse a
  should call `clear()` first.

**Usual wrong or shallow answers:**
- "a is destroyed" or "a cannot be touched again".
- "a is unchanged."

**Push with:**
1. "Why does the moved-from object still have to be destructible?" (Its destructor still runs at the end of
   its scope. This is why a move constructor sets the source's pointer to null.)
2. "After `auto p2 = std::move(p1);` with two `std::unique_ptr`s, what is p1?" (Null. For `unique_ptr` the
   standard specifies it.)

## QUESTION 3
> Describe, line by line, the move constructor of a class that owns a heap buffer through a raw pointer. Why
> should it be marked noexcept?

**A strong answer at this level contains:**
- The signature is `T(T&& other) noexcept`.
- Copy other's pointer and size into the new object's members. No allocation and no copying of elements.
- Set other's pointer to null and its size to zero, so that there is one owner and other's destructor does
  nothing harmful.
- Why noexcept: when a `std::vector` grows it moves its elements into the new block only if their move
  constructor is noexcept, and copies them otherwise. If a move threw halfway, some elements would already
  have been moved out of the old block and the vector could not put things back. push_back promises that
  the vector is unchanged if it throws, which is called the strong exception guarantee, and copying keeps
  that promise. Without noexcept a copyable type is copied every time a vector of it grows. A type that
  cannot be copied is moved anyway, and the vector then gives up that promise.

**Usual wrong or shallow answers:**
- Allocating and copying the buffer. That is a copy constructor.
- Forgetting to null the source, which gives a double delete.
- "noexcept is documentation" or "it makes the function faster", with no mechanism.

**Push with:**
1. "Now the move assignment operator. What is different?" (The target already owns a buffer, which must be
   released, and the operator must cope with the object being moved onto itself. Then take other's buffer,
   null other, return `*this`.)
2. "A class declares a copy constructor and no move constructor. What does `T b = std::move(a);` do?" (It
   copies. No move constructor is generated when a copy constructor is declared, and the copy constructor
   accepts an rvalue.)

## GRADING THIS BLOCK
- **Solid:** std::move as a cast, the moved-from state stated precisely, and a move constructor that steals
  and nulls with the vector-growth reason for noexcept.
- **Shaky:** believes std::move performs the move, or writes the move constructor correctly but cannot say
  why noexcept is there.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
