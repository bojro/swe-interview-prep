# INTERVIEWER KEY: lab, a minimal owning smart pointer (C++)

Sealed. Read privately when the user says they have finished the `unique-ptr` lab and asks for a review, and
not before. "Implement a simple unique_ptr" is a reported interview question; this is that question with
time to test it.

## WHAT A CORRECT SOLUTION DOES
- The class holds one raw pointer. Its destructor deletes it.
- Copy construction and copy assignment are deleted, so an attempted copy does not compile.
- The move constructor takes the source's pointer and sets the source to null.
- Move assignment deletes what the target owned, takes the source's pointer, nulls the source, and leaves
  the object unchanged when it is assigned to itself.
- `get`, `operator*`, `operator->` and a test for empty do not change ownership. `release` gives up the
  pointer without deleting. `reset` deletes the old object and takes a new pointer.
- The constructor from a raw pointer is `explicit`, the conversion to bool is `explicit`, and the move
  operations are `noexcept`.
- The object is the size of one pointer.

## REFERENCE IMPLEMENTATION
Move assignment is written as `reset(other.release())`, which is how the standard library does it and needs
no test for self-assignment. `reset` stores the new pointer before deleting the old one, so that while the
old object's destructor runs the owner already holds the new pointer.

Arrays (`new[]` and `delete[]`) and custom deleters are left out on purpose.

**`unique_ptr.cpp`**

```cpp
#include <cstdio>
#include <type_traits>
#include <utility>

template <typename T>
class UniquePtr {
 public:
  UniquePtr() noexcept = default;
  explicit UniquePtr(T* p) noexcept : ptr_(p) {}

  ~UniquePtr() { delete ptr_; }               // deleting a null pointer does nothing

  UniquePtr(const UniquePtr&) = delete;       // one owner: no copying
  UniquePtr& operator=(const UniquePtr&) = delete;

  UniquePtr(UniquePtr&& other) noexcept : ptr_(other.ptr_) { other.ptr_ = nullptr; }

  UniquePtr& operator=(UniquePtr&& other) noexcept {
    // release() empties `other` first, then reset() deletes what this object held.
    // If `other` is this same object, release() hands back our own pointer and
    // reset() puts it straight back, so self-assignment changes nothing.
    reset(other.release());
    return *this;
  }

  T& operator*() const { return *ptr_; }
  T* operator->() const noexcept { return ptr_; }
  T* get() const noexcept { return ptr_; }
  explicit operator bool() const noexcept { return ptr_ != nullptr; }

  T* release() noexcept {                     // give up ownership without deleting
    T* p = ptr_;
    ptr_ = nullptr;
    return p;
  }

  void reset(T* p = nullptr) noexcept {       // delete the old object, own p instead
    T* old = ptr_;
    ptr_ = p;
    delete old;
  }

 private:
  T* ptr_ = nullptr;
};

// ---- test ----
struct Tracker {
  static int live;
  int value;
  explicit Tracker(int v) : value(v) { ++live; }
  ~Tracker() { --live; }
};
int Tracker::live = 0;

static_assert(!std::is_copy_constructible<UniquePtr<Tracker>>::value, "must not copy");
static_assert(!std::is_copy_assignable<UniquePtr<Tracker>>::value, "must not copy-assign");
static_assert(std::is_move_constructible<UniquePtr<Tracker>>::value, "must move");
static_assert(std::is_move_assignable<UniquePtr<Tracker>>::value, "must move-assign");
static_assert(sizeof(UniquePtr<Tracker>) == sizeof(Tracker*), "no larger than a pointer");

// The strong-pass items. Off by default, so that a solution at pass level compiles and runs.
// Turn them on by adding -DSTRONG to the compile command.
#ifdef STRONG
static_assert(std::is_nothrow_move_constructible<UniquePtr<Tracker>>::value,
              "strong pass: the move constructor is noexcept");
static_assert(std::is_nothrow_move_assignable<UniquePtr<Tracker>>::value,
              "strong pass: move assignment is noexcept");
static_assert(!std::is_convertible<Tracker*, UniquePtr<Tracker>>::value,
              "strong pass: the constructor from a raw pointer is explicit");
static_assert(!std::is_convertible<UniquePtr<Tracker>, bool>::value,
              "strong pass: the conversion to bool is explicit");
#endif

#define CHECK(cond) \
  do { if (!(cond)) { std::printf("FAILED line %d: %s\n", __LINE__, #cond); return 1; } } while (0)

int main() {
  {
    UniquePtr<Tracker> empty;
    CHECK(!empty && empty.get() == nullptr);

    UniquePtr<Tracker> a(new Tracker(1));
    CHECK(a && Tracker::live == 1 && a->value == 1 && (*a).value == 1);

    UniquePtr<Tracker> b(std::move(a));                 // move construction
    CHECK(!a && b && b->value == 1 && Tracker::live == 1);

    UniquePtr<Tracker> c(new Tracker(2));
    c = std::move(b);                                   // target already owns something
    CHECK(!b && c->value == 1 && Tracker::live == 1);   // Tracker(2) was deleted

#ifdef STRONG
    UniquePtr<Tracker>& alias = c;
    c = std::move(alias);                               // self-assignment (a strong-pass item)
    CHECK(c && c->value == 1 && Tracker::live == 1);
#endif

    Tracker* raw = c.release();                         // we own raw now
    CHECK(!c && Tracker::live == 1);
    c.reset(raw);
    CHECK(c.get() == raw);
    c.reset(new Tracker(3));
    CHECK(c->value == 3 && Tracker::live == 1);
    c.reset();
    CHECK(!c && Tracker::live == 0);

    UniquePtr<Tracker> d(new Tracker(4));               // destroyed at the closing brace
  }
  CHECK(Tracker::live == 0);
  std::printf("ok: no leaks, no double deletes\n");
  return 0;
}
```

## HOW TO TEST IT
```
# pass level
c++ -std=c++17 -Wall -Wextra -g -fsanitize=address,undefined unique_ptr.cpp -o unique_ptr && ./unique_ptr
# strong-pass items as well: add -DSTRONG
c++ -std=c++17 -Wall -Wextra -g -fsanitize=address,undefined -DSTRONG unique_ptr.cpp -o unique_ptr && ./unique_ptr
```

The test has two levels. Without `-DSTRONG` it checks what a pass needs: no copying, move construction, move
assignment onto an owner that already holds something, `release`, `reset`, and no leak or double delete. With
`-DSTRONG` it also requires the strong-pass items a compiler or a run can check: `noexcept` moves, an
`explicit` constructor, an `explicit` conversion to bool (four `static_assert` lines, each naming the item
that is missing) and safe self-assignment (one more `CHECK` in `main`). Being able to explain those choices is
the rest of a strong pass, and only the review questions test that.

Run for this key (Apple clang 21), both ways, with the sanitizers and again at `-O2`: no warnings, and every
run printed `ok: no leaks, no double deletes`. A pass-level version (moves without `noexcept`, constructor
and bool conversion not `explicit`, move assignment that deletes first) was also run: it prints `ok` without
`-DSTRONG` and does not compile with it. A separate two-line program that copies a `UniquePtr<int>` was
confirmed not to compile (`error: call to deleted constructor`).

On macOS AddressSanitizer does not report leaks, so the counting `Tracker` type is what shows there are none.
On Linux the same flag includes leak checking.

For the user's version: paste the test section of the reference below their class (renaming if needed) and
compile it with the first command, without `-DSTRONG`. That run decides pass or not. Then compile again with
`-DSTRONG`: each `static_assert` that fires, and the self-assignment `CHECK` if it fails, is a strong-pass
item to raise in the review, not a failed lab. Try to compile `UniquePtr<int> b = a;` separately.

## MISTAKES TO LOOK FOR IN THE USER'S VERSION
- A move constructor that does not null the source. Both objects then delete the same pointer.
- Move assignment that overwrites the pointer without deleting the old object (a leak), or that deletes
  first and then breaks when an object is assigned to itself: `delete ptr_; ptr_ = other.ptr_; other.ptr_ =
  nullptr;` destroys the object and leaves a null pointer.
- Only a destructor written, with no move or copy operations. The compiler then generates a copy that
  duplicates the pointer, and the class compiles and double deletes.
- A constructor that is not `explicit`, so that a raw pointer silently becomes an owner when passed to a
  function.
- Move operations without `noexcept`.
- A conversion to bool that is not `explicit`, which lets `int n = p;` compile.
- `release` that deletes, or `get` that gives up ownership.
- `reset` written as `delete ptr_; ptr_ = p;`. While the old object's destructor runs, the owner still holds
  the pointer being deleted. Storing the new pointer first avoids that. Mention it; it is a small point and
  not a reason to fail the lab.
- Tested by running once with no sanitizer and no type that counts its instances.

## QUESTIONS TO ASK IN THE REVIEW
Ask these about their code, one at a time, before you tell them anything you found.

1. "Walk me through `a = std::move(b);` when a already owns an object. What is deleted, and when?"
2. "What happens if I write `UniquePtr<T> c = a;` with your class, and which line of your code decides
   that?"
3. "Why is the constructor from a raw pointer explicit?"
4. "What is `sizeof` your class? What would storing a custom deleter do to it?" (One pointer. A deleter with
   state adds its size; an empty one can be stored at no cost. The second half is beyond the lab.)

## PASS vs STRONG PASS at this level
- **Pass:** no copy, correct move construction and move assignment including the target that already owns
  something, and a test that counts instances.
- **Strong pass:** self-assignment is handled, the constructor and bool conversion are explicit, moves are
  noexcept, and they can explain each of those choices.
