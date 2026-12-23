# INTERVIEWER KEY: Casts, new and delete, and static (systems block, C++)

Sealed. Read privately before a quiz that includes `cpp-casts-allocation-static`. Level: core. Three short
topics that appear on every published list of C++ interview questions. They are asked quickly, and brisk,
exact answers are what is wanted. Nothing here needs more than a sentence or two for each part.

## QUESTION 1
> Name the four C++ casts and say what each is for. Why are they preferred to a C-style cast?

**A strong answer at this level contains:**
- `static_cast`: a conversion the compiler knows how to do and checks when compiling. Between numeric
  types, from `void*` to a typed pointer, and up or down a class hierarchy with no check at run time.
- `dynamic_cast`: down or across a hierarchy of classes with virtual functions, checked while the program
  runs. For a pointer it returns null when the object is not of the requested type; for a reference it
  throws `std::bad_cast`.
- `const_cast`: adds or removes const. Writing through the result is undefined behavior if the object was
  itself declared const.
- `reinterpret_cast`: treats the same bits as another type, such as a pointer as a pointer to an unrelated
  type or as an integer. For low-level code only; most uses of the result are not portable.
- Why not `(T)x`: the C-style cast tries several of these in turn and will silently drop const or
  reinterpret bits. A named cast says which conversion is meant, the compiler refuses anything else, and
  the casts can be found by searching.

**Usual wrong or shallow answers:**
- "static_cast is checked at run time."
- "dynamic_cast works on any class." It needs at least one virtual function.
- "reinterpret_cast converts the value", for example an int to a float.
- "const_cast makes it safe to modify a const object."

**Push with:**
1. "A `Base*` points at a `Derived1` object. What do `static_cast<Derived2*>` and `dynamic_cast<Derived2*>`
   each give you?" (The static_cast compiles and returns a pointer that it is undefined behavior to use.
   The dynamic_cast returns null.)
2. "How would you read the bytes of a float as a 32-bit integer?" (Copy them with `std::memcpy`, or use
   `std::bit_cast` in C++20. Reading through a reinterpret_cast pointer breaks the aliasing rules. A bonus;
   no penalty for not knowing.)

## QUESTION 2
> What does new do that malloc does not? What goes wrong if you free memory from new with free, or release
> an array from new[] with delete?

**A strong answer at this level contains:**
- `malloc` returns raw bytes as a `void*`, knows nothing about types, and returns null when it fails.
  `new` allocates the memory and then runs the constructor, returns a typed pointer, and throws
  `std::bad_alloc` when it fails. `delete` runs the destructor and then frees the memory; `free` only
  frees.
- `free` on memory from `new`: the destructor never runs, and the two allocators need not be the same
  one. `delete` on memory from `malloc`: a destructor runs on an object that was never constructed. Both
  are undefined behavior.
- `new T[n]` constructs n objects, and `delete[]` destroys all n and frees the block. Plain `delete` on
  that pointer is undefined behavior: in practice one destructor runs where n should, or the heap is
  corrupted.
- Modern code writes none of these by hand. It uses `std::vector`, `std::make_unique` and
  `std::make_shared`.

**Usual wrong or shallow answers:**
- "new is malloc with nicer syntax."
- "delete and delete[] are the same for simple types." Still undefined.
- "new returns null when it fails."

**Push with:**
1. "What are the two steps of `delete p`?" (The destructor is called, then the memory is released.
   Deleting a null pointer does nothing.)
2. "What is placement new?" (`new (address) T(args)` constructs an object in memory the program already
   has and allocates nothing. It is how a vector builds elements in its spare capacity, and such an object
   is destroyed by calling its destructor directly. The name and the purpose are enough.)

## QUESTION 3
> What are the different meanings of the keyword static in C++? When is a global variable constructed and
> destroyed, and when is a static local variable?

**A strong answer at this level contains:**
- On a local variable: one instance for the whole program, which keeps its value between calls of the
  function.
- On a global variable or a function outside any class: the name is visible only inside that source file
  (internal linkage).
- On a member of a class: it belongs to the class and not to any one object. A static data member is one
  variable shared by all objects, and a static member function has no `this`.
- Global variables are constructed before `main` starts, in the order they are defined within one source
  file. The order between different source files is not specified. They are destroyed after `main`
  returns, in the reverse of the order they were constructed.
- A static local with a constructor or a run-time initializer is constructed the first time execution
  reaches its definition, and never if the function is never called. It is destroyed at program exit along
  with the globals. One with a constant initializer may be set up before the program starts; accept either
  account.

**Usual wrong or shallow answers:**
- "static means constant."
- "A static local is initialized again on every call."
- "Globals in different files are constructed in the order the files are listed." The order is not
  specified.

**Push with:**
1. "What is the static initialization order problem, and the usual fix?" (A global in one file whose
   constructor uses a global from another file may run before that one has been constructed. The fix is to
   make the object a static local inside a function that returns a reference to it, so that it is
   constructed on first use.)
2. "Two threads call a function at the same moment, and it has a static local with a constructor. How many
   times does the constructor run?" (Once. Since C++11 the language guarantees it, and the second thread
   waits for the first to finish.)

## GRADING THIS BLOCK
- **Solid:** the four casts with one use each, constructors and destructors as the difference between new
  and malloc with the mismatches named as undefined, and the three meanings of static with globals before
  `main` and static locals on first use.
- **Shaky:** can list the casts or the meanings of static without saying what each does, or thinks a
  mismatched delete is harmless for simple types.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
