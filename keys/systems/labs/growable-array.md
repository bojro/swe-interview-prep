# INTERVIEWER KEY: lab, a small growable array (C++)

Sealed. Read privately when the user says they have finished the `growable-array` lab and asks for a review,
and not before. "Implement a vector" is a reported interview question. In an interview the storage question
below is where candidates are stopped.

## WHAT A CORRECT SOLUTION DOES
- Storage is raw memory with no objects in it, from `::operator new` (or an allocator, or malloc). Elements
  are constructed into it one at a time with placement new and destroyed one at a time with an explicit
  destructor call.
- The class tracks a size and a capacity. Only the first `size` slots hold objects.
- When a push_back finds the block full it allocates a block larger by a constant factor, moves the elements
  across, destroys the old ones and frees the old block with the function that matches the allocation.
- The destructor destroys exactly `size` elements and then frees the block.
- Copy construction allocates and copies every element. Move construction takes the block and leaves the
  source empty. Both assignments work, including assignment to itself.
- `reserve` changes the capacity and never the size, and constructs nothing.

## REFERENCE IMPLEMENTATION
Assignment is one operator taking its argument by value (copy-and-swap), which serves as both copy and move
assignment.

When it has to grow, the reference constructs the new element in the new block before it moves the old
elements and frees the old block. The argument can refer to an element of the same vector, as in
`v.push_back(v[0])`, and that element must still be alive when it is read. The test includes this case.

Elements are moved with `std::move_if_noexcept`, as the standard library does. A user who uses plain
`std::move` has not made an error for this lab.

Limits of the reference: the copy constructor cleans up if an element's copy throws, but a push_back that
throws in the middle of growing leaks the new block. Types that need more alignment than `::operator new`
gives are not handled. Neither is expected of the user.

**`vec.cpp`**

```cpp
#include <cstddef>
#include <cstdio>
#include <new>
#include <string>
#include <utility>

template <typename T>
class Vec {
 public:
  Vec() noexcept = default;

  ~Vec() {
    destroy_all();
    deallocate(data_);
  }

  Vec(const Vec& other) : data_(allocate(other.size_)), capacity_(other.size_) {
    try {
      for (; size_ < other.size_; ++size_) new (data_ + size_) T(other.data_[size_]);
    } catch (...) {             // a copy threw: undo, because no destructor will run
      destroy_all();
      deallocate(data_);
      throw;
    }
  }

  Vec(Vec&& other) noexcept
      : data_(other.data_), size_(other.size_), capacity_(other.capacity_) {
    other.data_ = nullptr;
    other.size_ = 0;
    other.capacity_ = 0;
  }

  // One operator for copy and move assignment (copy-and-swap). The argument is
  // built by the copy or move constructor; swapping gives it our old contents,
  // which its destructor then frees. Self-assignment needs no special case.
  Vec& operator=(Vec other) noexcept {
    swap(other);
    return *this;
  }

  void swap(Vec& other) noexcept {
    std::swap(data_, other.data_);
    std::swap(size_, other.size_);
    std::swap(capacity_, other.capacity_);
  }

  std::size_t size() const noexcept { return size_; }
  std::size_t capacity() const noexcept { return capacity_; }
  bool empty() const noexcept { return size_ == 0; }
  T& operator[](std::size_t i) { return data_[i]; }
  const T& operator[](std::size_t i) const { return data_[i]; }

  void reserve(std::size_t wanted) {
    if (wanted > capacity_) regrow(wanted);
  }

  void push_back(const T& value) { emplace(value); }
  void push_back(T&& value) { emplace(std::move(value)); }

  void pop_back() {
    --size_;
    data_[size_].~T();
  }

  void clear() noexcept { destroy_all(); }

 private:
  // Raw memory with no objects in it. new T[n] would construct n objects.
  static T* allocate(std::size_t n) {
    return n == 0 ? nullptr : static_cast<T*>(::operator new(n * sizeof(T)));
  }
  static void deallocate(T* p) noexcept { ::operator delete(p); }

  void destroy_all() noexcept {
    while (size_ > 0) {
      --size_;
      data_[size_].~T();
    }
  }

  // Move the elements into a block of new_capacity and free the old block.
  void regrow(std::size_t new_capacity) {
    T* fresh = allocate(new_capacity);
    move_into(fresh);
    release_old(fresh, new_capacity);
  }

  template <typename U>
  void emplace(U&& value) {
    if (size_ < capacity_) {
      new (data_ + size_) T(std::forward<U>(value));
      ++size_;
      return;
    }
    std::size_t new_capacity = capacity_ == 0 ? 1 : capacity_ * 2;
    T* fresh = allocate(new_capacity);
    // Build the new element first. `value` may refer to an element of this very
    // vector (v.push_back(v[0])), so it must be read before the old block goes.
    new (fresh + size_) T(std::forward<U>(value));
    move_into(fresh);
    std::size_t new_size = size_ + 1;
    release_old(fresh, new_capacity);
    size_ = new_size;
  }

  void move_into(T* fresh) {
    for (std::size_t i = 0; i < size_; ++i) {
      new (fresh + i) T(std::move_if_noexcept(data_[i]));
    }
  }

  void release_old(T* fresh, std::size_t new_capacity) noexcept {
    std::size_t kept = size_;
    destroy_all();              // destroy the moved-from elements in the old block
    deallocate(data_);
    data_ = fresh;
    size_ = kept;
    capacity_ = new_capacity;
  }

  T* data_ = nullptr;
  std::size_t size_ = 0;
  std::size_t capacity_ = 0;
};

// ---- test ----
struct Tracker {
  static int live, constructed, destroyed;
  int value;
  explicit Tracker(int v) : value(v) { ++live; ++constructed; }
  Tracker(const Tracker& o) : value(o.value) { ++live; ++constructed; }
  Tracker(Tracker&& o) noexcept : value(o.value) { o.value = -1; ++live; ++constructed; }
  Tracker& operator=(const Tracker&) = default;
  ~Tracker() { --live; ++destroyed; }
};
int Tracker::live = 0, Tracker::constructed = 0, Tracker::destroyed = 0;

#define CHECK(cond) \
  do { if (!(cond)) { std::printf("FAILED line %d: %s\n", __LINE__, #cond); return 1; } } while (0)

int main() {
  {
    Vec<Tracker> v;
    CHECK(v.empty() && v.capacity() == 0);

    v.reserve(8);                                   // memory only, no objects
    CHECK(v.capacity() >= 8 && v.size() == 0 && Tracker::live == 0);

    for (int i = 0; i < 100; ++i) v.push_back(Tracker(i));
    CHECK(v.size() == 100 && Tracker::live == 100 && v.capacity() >= 100);
    for (int i = 0; i < 100; ++i) CHECK(v[i].value == i);

    v.pop_back();
    CHECK(v.size() == 99 && Tracker::live == 99);

    Vec<Tracker> copy(v);                           // deep copy
    CHECK(copy.size() == 99 && Tracker::live == 198);
    copy[0].value = 1000;
    CHECK(v[0].value == 0);                         // the two do not share storage

    Vec<Tracker> moved(std::move(copy));            // steals the block
    CHECK(moved.size() == 99 && copy.size() == 0 && Tracker::live == 198);

    Vec<Tracker> assigned;
    assigned.push_back(Tracker(7));
    assigned = v;                                   // copy assignment over existing contents
    CHECK(assigned.size() == 99 && assigned[5].value == 5 && Tracker::live == 297);
    assigned = std::move(moved);                    // move assignment
    CHECK(assigned.size() == 99 && assigned[0].value == 1000 && Tracker::live == 198);

    Vec<Tracker>& alias = v;
    v = alias;                                      // self-assignment
    CHECK(v.size() == 99 && v[98].value == 98 && Tracker::live == 198);

    v.clear();
    CHECK(v.empty() && Tracker::live == 99);
  }
  CHECK(Tracker::live == 0 && Tracker::constructed == Tracker::destroyed);

  {
    Vec<std::string> words;
    words.push_back(std::string(40, 'a'));          // long enough to live on the heap
    for (int i = 0; i < 20; ++i) words.push_back(words[0]);   // argument is our own element
    CHECK(words.size() == 21);
    for (std::size_t i = 0; i < words.size(); ++i) CHECK(words[i] == std::string(40, 'a'));
  }
  std::printf("ok: %d constructed, %d destroyed\n", Tracker::constructed, Tracker::destroyed);
  return 0;
}
```

## HOW TO TEST IT
```
c++ -std=c++17 -Wall -Wextra -g -fsanitize=address,undefined vec.cpp -o vec && ./vec
```

Run for this key (Apple clang 21) with the sanitizers and again at `-O2`: no warnings, and both printed `ok: 619
constructed, 619 destroyed`. On macOS AddressSanitizer does not report leaks; the counting `Tracker` type and
the final check that constructions equal destructions do that job.

For the user's version: compile with the same flags and paste the test section of the reference below their
class. The `Tracker` type has no default constructor on purpose, so a class that stores its elements with
`new T[n]` will not compile against it.

## MISTAKES TO LOOK FOR IN THE USER'S VERSION
- Storage from `new T[capacity]`. This constructs `capacity` objects at once, needs a default constructor,
  and makes push_back an assignment over a live object. It is the mistake the lab exists to surface. Signs:
  `reserve` changes the count of live objects, or the class does not compile with `Tracker`.
- A destructor that frees the block without destroying the elements, or that destroys `capacity` of them.
- Elements moved to the new block with `memcpy` or `realloc`. Wrong for any type that owns something,
  `std::string` included.
- Growth by one slot or by a fixed number, which makes n appends cost n squared.
- A capacity that starts at zero and is doubled, staying zero.
- `push_back(const T& value)` that reallocates and then reads `value` when it referred to an element of the
  old block. AddressSanitizer reports a heap use after free.
- `pop_back` that lowers the size and does not destroy the element.
- No copy constructor (two vectors then share and double free one block), or a copy assignment that leaks
  the old block or breaks when assigned to itself.
- A move constructor that leaves the source's size or capacity set.
- Memory from `::operator new` freed with `delete[]`, or from malloc freed with delete.
- `reserve` that can shrink the block or that changes the size.

## QUESTIONS TO ASK IN THE REVIEW
Ask these about their code, one at a time, before you tell them anything you found.

1. "Why can the storage not come from `new T[capacity]`?"
2. "The vector is full and I call `v.push_back(v[0])`. Walk me through your code line by line."
3. "What does your destructor do, in order? What would go wrong if it destroyed `capacity` elements?"
4. "Why multiply the capacity when growing? What would adding ten each time cost over a million appends?"

## PASS vs STRONG PASS at this level
- **Pass:** raw storage with placement new, exact construction and destruction counts, geometric growth, and
  correct copy, move and destruction.
- **Strong pass:** the `v.push_back(v[0])` case is handled or they find the bug when asked to walk through
  it, and they can say what their class does when an element's constructor throws.
