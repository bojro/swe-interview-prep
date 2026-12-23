# INTERVIEWER KEY: Copying and the rules of three, five and zero (systems block, C++)

Sealed. Read privately before a quiz that includes `cpp-copy-and-rule-of-five`. Level: core. Usually asked
with a small class on screen. The follow-up is often "now fix it", which is the `unique-ptr` and
`growable-array` labs.

## QUESTION 1
> A class owns a buffer through a raw pointer and its destructor deletes the buffer, but it has no copy
> constructor. What happens when an object is copied and both copies go out of scope?

**A strong answer at this level contains:**
- The compiler-generated copy constructor copies the pointer's value, so both objects point at the same
  buffer (a shallow copy).
- When the first one is destroyed its destructor deletes the buffer. The second now holds a dangling
  pointer, and when it is destroyed it deletes the same buffer again. Deleting twice is undefined behavior;
  in practice a crash or a corrupted heap.
- Any use of the second object between the two destructions is a use after free.
- The fix: write a copy constructor and copy assignment that allocate and copy the contents, or delete them
  to forbid copying, or, best, hold the buffer in a `std::vector` or `std::unique_ptr` so that the generated
  functions are correct.

**Usual wrong or shallow answers:**
- "The compiler makes a deep copy."
- "It leaks." The problem is the opposite: the buffer is freed twice.
- "It will not compile without a copy constructor."

**Push with:**
1. "Same class, and now `a = b;` using the compiler-generated assignment. What two things go wrong?" (a's
   own buffer is leaked, and then both destructors delete b's buffer.)
2. "What does a hand-written copy assignment have to deal with that the copy constructor does not?" (The
   object already owns a resource that must be released, and it may be assigned to itself.)

## QUESTION 2
> Which are the five special member functions in the rule of five, and when does the rule of zero apply
> instead?

**A strong answer at this level contains:**
- Destructor, copy constructor, copy assignment operator, move constructor, move assignment operator.
- Rule of three: a class that needs to write one of the destructor, copy constructor and copy assignment
  almost always needs all three. The rule of five adds the two move operations, because declaring a
  destructor or a copy operation stops the compiler generating the moves, and the class then copies where it
  could have moved.
- Rule of zero: a class that does not manage a resource directly should declare none of the five. Give it
  members that manage themselves (`std::vector`, `std::string`, `std::unique_ptr`) and the generated
  functions are right. Only small classes whose whole job is to own a resource need the five.

**Usual wrong or shallow answers:**
- Counting the default constructor among the five.
- "Always write all five."
- Not knowing that a declared destructor suppresses the generated move operations.

**Push with:**
1. "A class has a `std::unique_ptr` member and declares none of the five. Can it be copied? Moved?" (It
   cannot be copied, because the member cannot. It can be moved.)
2. "What do `= default` and `= delete` do on one of these functions?" (`= default` asks for the compiler's
   version explicitly. `= delete` keeps the declaration and makes any use of it a compile error. A deleted
   function still takes part in overload resolution, which is how it blocks a call that would otherwise
   fall back to another overload.)

## QUESTION 3
> What is the difference between copy construction and copy assignment, and which one runs in the statement
> T b = a; ?

**A strong answer at this level contains:**
- Copy construction makes a new object from an existing one. There is no earlier state to clean up.
- Copy assignment overwrites an object that already exists. It has to release or reuse what the object holds
  and cope with being assigned to itself.
- `T b = a;` is copy construction. It is an initialization, despite the equals sign. `b = a;` on a later
  line is assignment.

**Usual wrong or shallow answers:**
- "`T b = a;` calls operator=."
- "It default-constructs b and then assigns."

**Push with:**
1. "How many copies does `T x = f();` make, where f returns a T by value?" (None since C++17 for the step
   from the returned value into x: the result is constructed directly in x. Inside f, a named local that
   is returned is usually built in place too, and is moved if the compiler cannot do that.)
2. "What is copy-and-swap?" (Assignment takes its argument by value, which makes the copy, and swaps it with
   the object. The old contents are destroyed with the argument. It handles self-assignment and leaves the
   object untouched if the copy throws.)

## GRADING THIS BLOCK
- **Solid:** shallow copy leading to a double delete, the five functions with the rule of zero as the aim,
  and construction versus assignment told apart on the code.
- **Shaky:** says "deep copy versus shallow copy" but calls the bug a leak, or cannot list the five.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
