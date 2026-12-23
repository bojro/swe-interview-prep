# INTERVIEWER KEY: Virtual functions (systems block, C++)

Sealed. Read privately before a quiz that includes `cpp-virtual-dispatch`. Level: core. "How do virtual
functions work" is among the most repeated C++ questions in the reports. The standard does not require a
vtable; every mainstream compiler uses one.

## QUESTION 1
> Describe what the compiled code does, step by step, for a call to a virtual function through a base-class
> pointer.

**A strong answer at this level contains:**
- Each class that has virtual functions has one table of function addresses (the vtable), with a slot for
  each virtual function, filled with that class's own overrides.
- Each object of such a class contains a hidden pointer to its class's table, set by the constructor.
- The call `p->f()` loads that pointer from the object, loads the function's address from f's slot in the
  table, and calls through it, passing p as `this`.
- The slot number is fixed at compile time. Which table is used depends on the object's real type at run
  time.

**Usual wrong or shallow answers:**
- "The compiler checks the type with if statements" or "it looks the function up by name".
- "Each object has its own table."

**Push with:**
1. "A base-class constructor calls a virtual function. Which version runs?" (The base class's. While the
   base part is being constructed the object's table pointer refers to the base table, and the derived part
   does not exist yet.)
2. "What does the `override` keyword do?" (It makes it a compile error if the function does not override a
   virtual function of a base class, which catches a mismatched signature. It has no effect at run time.)
3. "What is a pure virtual function, and what is an abstract class?" (A pure virtual function is declared
   with `= 0`. The base class leaves it for derived classes to implement. A class with at least one pure
   virtual function is abstract: no object of it can be created, only pointers and references to it, and
   a derived class that does not override the function is abstract too. It is how C++ writes an
   interface.)
4. "A function takes a `Base` by value and you pass it a `Derived`. What happens?" (Object slicing. Only
   the Base part is copied into the parameter. The Derived members are gone and the copy's table pointer
   is Base's, so virtual calls on it run Base's versions. Take the parameter by reference or by pointer.
   The same thing happens when Derived objects are stored in a `std::vector<Base>`.)

## QUESTION 2
> You delete a derived object through a base-class pointer and the base destructor is not virtual. What
> happens?

**A strong answer at this level contains:**
- By the standard it is undefined behavior.
- In practice only the base destructor runs. The derived class's destructor and the destructors of its
  members do not, so whatever they own is leaked.
- The fix: a class that is meant to be deleted through a base pointer declares `virtual ~Base() = default;`.
  The delete then goes to the most derived destructor, which runs the base destructors in turn.

**Usual wrong or shallow answers:**
- "The derived destructor runs anyway."
- "It is fine as long as the derived class adds no members." Still undefined.

**Push with:**
1. "Why is every destructor not virtual by default?" (It would put a table pointer in every object and the
   language does not charge for what a type does not use. Types that are not designed as base classes do not
   need it.)
2. "Does the problem arise with `std::shared_ptr<Base> p = std::make_shared<Derived>();`?" (No. The
   shared_ptr records how to delete the object it was created with. A `std::unique_ptr<Base>` does have the
   problem.)

## QUESTION 3
> What does a virtual call cost compared with an ordinary call, and where does most of that cost come from
> in a tight loop?

**A strong answer at this level contains:**
- The direct cost is two extra loads (the table pointer, then the function address) and an indirect call: a
  few cycles when the branch is predicted.
- The larger cost is usually that the compiler cannot inline a call it cannot see the target of. For a small
  function in a hot loop that loses inlining and everything inlining would have allowed, such as vectorizing
  the loop.
- If the loop calls a different override on each iteration in no predictable pattern, the indirect branch is
  mispredicted, at fifteen to twenty cycles a time.
- Each object also carries the table pointer, and objects used this way tend to be reached through pointers
  scattered over the heap.

**Usual wrong or shallow answers:**
- "Virtual calls are slow", with no mechanism or with a figure off by orders of magnitude.
- "There is no cost."
- Only the pointer loads, with nothing about inlining.

**Push with:**
1. "The set of types is known when you compile. How could you avoid the virtual call?" (A template, a
   `std::variant` with `std::visit`, or marking the class or function `final` so the compiler can call it
   directly.)
2. "When does none of this make a difference?" (When the function does real work, the call is noise. Measure
   before changing a design for it.)

## GRADING THIS BLOCK
- **Solid:** table per class and pointer per object with the three steps of the call, the missing derived
  destructor, and lost inlining as the main cost.
- **Shaky:** says "vtable" without being able to say where the pointer is or what the call does.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
