# INTERVIEWER KEY: std::vector and the standard containers (systems block, C++)

Sealed. Read privately before a quiz that includes `cpp-vector-and-containers`. Level: core. "Implement a
vector" is the coding form (the `growable-array` lab). Growth factors differ by standard library: 2 in the
GNU and LLVM libraries, 1.5 in Microsoft's.

## QUESTION 1
> What happens inside a vector when push_back is called and its size equals its capacity? Why is push_back
> still described as constant time on average?

**A strong answer at this level contains:**
- It allocates a new block with a larger capacity, larger by a constant factor. It constructs the new
  element in the new block first, because the argument may refer to an element of this same vector, as in
  `v.push_back(v[0])`. Then it moves the existing elements across (or copies them, if their move constructor
  is not noexcept and the type can be copied), destroys the old elements and frees the old block.
- That one call is O(n). Because the capacity grows by a factor each time, reallocations become rarer as the
  vector grows: n calls to push_back move O(n) elements in total, so the cost averaged over the calls is
  constant. This is what amortized constant time means.
- Growing by a fixed amount would make n calls cost O(n squared).
- Calling `reserve(n)` first avoids every reallocation when the final size is known.

**Usual wrong or shallow answers:**
- "It adds one more slot" or "it extends the block in place".
- "Amortized means usually fast", with no argument from the growth factor.

**Push with:**
1. "Why multiply the capacity and not add a fixed amount each time?" (With a fixed increment the number of
   reallocations is proportional to n and each copies everything, so the total is quadratic.)
2. "A vector grows to a million elements and is then emptied. Does it give the memory back?" (No. Capacity
   does not shrink by itself. `shrink_to_fit` asks for it.)
3. "What is the difference between `push_back` and `emplace_back`?" (`push_back` takes an element that
   already exists and copies or moves it into the vector. `emplace_back` takes the constructor's arguments
   and builds the element in place in the vector's storage, so no temporary is made. For an object you
   already hold the two do the same. `emplace_back` also runs explicit constructors, so
   `v.emplace_back(10)` on a vector of vectors compiles and adds a vector of ten elements, which may not
   be what was meant.)

## QUESTION 2
> You hold a reference to an element of a vector and then push_back another element. Is the reference still
> safe to use?

**A strong answer at this level contains:**
- Not in general. If the push_back reallocated, every reference, pointer and iterator into the vector refers
  to the freed block, and using one is undefined behavior.
- If the size was below the capacity there was no reallocation and references to existing elements remain
  valid.
- Since the caller usually cannot tell, treat any insertion as invalidating. The fixes are to reserve enough
  first, to keep an index and not a reference, or to take the reference again afterwards.

**Usual wrong or shallow answers:**
- "Yes, references stay valid."
- "No, never", without the capacity condition. Right in practice and shallow.

**Push with:**
1. "Which standard containers keep references to their elements valid when you insert?" (`std::list`,
   `std::map` and `std::set`, which allocate a node for each element. `std::unordered_map` keeps references
   valid too, though a rehash invalidates its iterators.)
2. "Which tool would catch this bug?" (AddressSanitizer reports a heap use after free, with the stack of the
   access and of the free.)

## QUESTION 3
> When would you choose std::map over std::unordered_map, and why is a std::vector often faster than a
> std::list even when inserting in the middle?

**A strong answer at this level contains:**
- `std::map` is a balanced tree: O(log n) lookup and insertion, and the keys are kept sorted, so it gives
  in-order iteration, range queries and the smallest or largest key. Its worst case is the same as its usual
  case.
- `std::unordered_map` is a hash table: O(1) lookup on average, O(n) in the worst case, no order, and an
  occasional pause while it rehashes.
- Choose the map when order or range queries are needed, otherwise the unordered map.
- Vector against list for inserting in the middle: both first have to find the place, which is O(n). In the
  list that walk follows a pointer and probably misses the cache at every node, and the insertion allocates
  a node. In the vector the search runs over contiguous memory and the insertion shifts the tail in one
  block move, which hardware does quickly. For small elements the vector usually wins. The list wins when
  the position is already in hand and the elements are expensive to move.

**Usual wrong or shallow answers:**
- "unordered_map is always better because it is O(1)."
- "Inserting into a list is O(1), so the list is faster", ignoring the search and the allocation.
- "std::map is a hash map."

**Push with:**
1. "What is the worst case for an unordered_map lookup, and when does it happen?" (O(n), when many keys land
   in the same bucket through a poor hash function or keys chosen to collide.)
2. "You have twenty keys that are looked up constantly. What would you use?" (A small sorted array or vector
   of pairs is a good answer, because it stays in one or two cache lines. "At twenty it hardly matters" with
   reasoning is also fine.)

## GRADING THIS BLOCK
- **Solid:** the reallocation steps with the geometric argument, invalidation tied to capacity, and
  container choices argued from both big-O and memory layout.
- **Shaky:** knows the vector doubles but not why that gives constant average cost, or argues containers
  from big-O alone.
- **Missing:** cannot answer the first question without help, or answers it with one of the wrong answers
  above and holds to it when pushed.
