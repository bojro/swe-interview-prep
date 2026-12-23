# INTERVIEWER KEY: Templates (systems block, C++)

Sealed. Read privately before a quiz that includes `cpp-templates`. Level: core. New graduates are asked
what templates are and where they go. Specialization, SFINAE and variadic templates appear in the sources
for experienced hires; do not mark their absence down.

## QUESTION 1
> You call a function template with a type that does not support an operation the template uses. What
> happens, and when do you find out?

**A strong answer at this level contains:**
- A compile error, raised at the point where the template is instantiated with that type: where the compiler
  generates the function for it. It is not an error when the template is written, and it is not a run-time
  error.
- Code inside a template that depends on the type parameter is checked only when a real type is supplied.
- The error message points into the template's body and is often long. C++20 concepts let a template state
  its requirements, so the error appears at the call and says which requirement failed.

**Usual wrong or shallow answers:**
- "A run-time error" or "an exception".
- "It fails where the template is defined."

**Push with:**
1. "A class template has one member function that needs `operator<`. Can you use the class with a type that
   has none?" (Yes, provided that member is never called. Members of a class template are generated only
   when used.)
2. "In one sentence, what is a C++20 concept?" (A named requirement on a template's type arguments that the
   compiler checks at the point of use.)

## QUESTION 2
> Why do template definitions usually go in header files?

**A strong answer at this level contains:**
- The compiler generates code for a template only when it sees it used with particular types, and to do that
  it needs the full definition in the file it is compiling.
- Each source file is compiled separately. If the definition were in one source file, another file using the
  template would see only a declaration and generate nothing, and the linker would report an undefined
  symbol.
- So the definition goes in a header that every user includes. The linker merges the identical copies
  generated in different files.
- The cost is compile time: every file that includes the header compiles the template again.

**Usual wrong or shallow answers:**
- "Templates are macros."
- "It is a convention."
- "The linker instantiates templates."

**Push with:**
1. "Two source files include the header and both use the template with int. Why is that not a 'multiple
   definition' error at link time?" (Template instantiations are allowed to be defined in several files as
   long as the definitions are identical, and the linker keeps one.)
2. "What is explicit instantiation?" (A line in one source file, such as `template class Stack<int>;`, that
   makes the compiler generate that version there, so other files can link to it without seeing the
   definition.)

## QUESTION 3
> You need one algorithm to work on several types. Compare doing it with a template and with a base class
> that has virtual functions.

**A strong answer at this level contains:**
- Template: the type is fixed at compile time and the compiler generates a separate copy of the algorithm
  for each type. Calls are direct and can be inlined. The types need no common base class. The costs are
  code size, compile time, definitions in headers, and that the type cannot be chosen while the program
  runs.
- Virtual functions: one compiled copy of the algorithm works through a base-class interface. The concrete
  type can be chosen at run time and different types can sit in one container of base pointers. The costs
  are an indirect call that cannot be inlined, and that every type has to derive from the base.
- Choose the template when the types are known at compile time and the call is hot. Choose virtual functions
  when the type varies at run time.

**Usual wrong or shallow answers:**
- "Templates are faster, so always templates."
- "Templates are for containers and virtual functions are for classes."
- Not seeing that the template version cannot hold a mixture of types chosen at run time.

**Push with:**
1. "You have to keep a list of shapes of different kinds, chosen by the user while the program runs. Which
   approach, and why can the other not do it directly?" (Virtual functions, or a variant. A vector has one
   element type, fixed at compile time.)
2. "`std::sort` with a lambda is usually faster than C's `qsort` with a function pointer. Why?" (The
   comparison is a template parameter, so it is inlined into the sort. qsort makes a call through a pointer
   for every comparison.)

## GRADING THIS BLOCK
- **Solid:** error at instantiation, the separate-compilation reason for headers, and the compile-time
  versus run-time trade with a cost on each side.
- **Shaky:** describes templates as generics from another language, or gives "convention" for the header
  rule.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
