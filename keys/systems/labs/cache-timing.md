# INTERVIEWER KEY: lab, measure what memory order costs (Python or C++)

Sealed. Read privately when the user says they have finished the `cache-timing` lab and asks for a review,
and not before. A measurement lab: most of the review is about whether the numbers mean what the user thinks
they mean.

## WHAT A CORRECT SOLUTION DOES
- The buffer is far larger than the last-level cache: at least 64 MB.
- Every byte of it is written before any timing, so that the operating system has provided the memory before
  the clock starts. Otherwise the first pass pays for a page fault on each new page.
- Every measurement runs the same loop and makes the same number of reads. Only the step differs.
- Each measurement is repeated, and the result is reported as nanoseconds per read.
- The loop's result is used, so the reads cannot be skipped.
- In-order reads are clearly faster than reads that jump by more than a page, and the write-up explains it
  with cache lines, the prefetcher and, for the large steps, the TLB.

## REFERENCE IMPLEMENTATION
Both references walk a buffer whose size is a power of two with `i = (i + step) & mask`. With an odd step
every position is visited before any repeats, so no list of positions is needed and the loop body is
identical for every step.

Numbers from the runs for this key, on an ARM Mac (16 KB pages, and a reported cache line of 128 bytes;
most x86 machines have 64-byte lines and 4 KB pages). Python: 50, 52, 225 and 280 ns per read for steps of 1, 64, 16,449 and
40,000,003. C++ at `-O2`: about 0.9, between 1.1 and 1.9, about 4 and about 4 ns.

Reading those numbers. Python's 50 ns is the interpreter; the extra 175 to 230 ns in the last two rows is
memory. A step of 64 costs almost the same as a step of 1 because a small constant stride is exactly what
the hardware prefetcher detects. A step just over a page defeats the prefetcher, which on most processors
does not follow a pattern across a page boundary, and puts every read on a different page.

The C++ figure for far-apart reads, about 4 ns, is well below the 100 ns of a single read from memory. The
reads do not depend on each other, so the processor has many of them in flight at once. A version in which
each read's position is computed from the value just read (pointer chasing) cannot overlap them and shows
the full cost. A user who notices this gap and explains it has understood more than the lab asks.

**`cache_timing.py`**

```python
import time

SIZE = 1 << 27          # 128 MB: far larger than any CPU cache. Must be a power of two.
READS = 2_000_000       # the same number of reads in every measurement
MASK = SIZE - 1


def walk(buf, step):
    """Read READS bytes from buf, moving `step` bytes each time, and return ns per read."""
    total = 0
    i = 0
    start = time.perf_counter()
    for _ in range(READS):
        total += buf[i]
        i = (i + step) & MASK       # an odd step visits every position before repeating
    elapsed = time.perf_counter() - start
    assert total == READS           # every byte is 1, so the loop did read them
    return elapsed * 1e9 / READS


if __name__ == '__main__':
    # Writing a 1 to every byte makes the operating system back the whole buffer
    # with real memory now, so page faults do not land inside the timings.
    buf = bytearray(b'\x01' * 4096) * (SIZE // 4096)

    steps = [
        ('in order, step 1', 1),
        ('one cache line, step 64', 64),
        ('over a page, step 16449', 16449),
        ('far apart, step 40000003', 40_000_003),
    ]
    for label, step in steps:
        best = min(walk(buf, step) for _ in range(3))   # best of three removes noise
        print(f'{label:28s} {best:7.1f} ns per read')
```

**`cache_timing.cpp`**

```cpp
#include <chrono>
#include <cstddef>
#include <cstdint>
#include <cstdio>
#include <vector>

const std::size_t kSize = std::size_t{1} << 28;   // 256 MB, a power of two
const std::size_t kMask = kSize - 1;
const std::size_t kReads = 50000000;              // the same in every measurement

// A volatile store cannot be removed or moved by the optimizer. Without it the
// compiler is free to do the whole loop after the second clock reading.
volatile std::uint64_t g_sink = 0;

// Read kReads bytes, moving `step` bytes each time. Returns ns per read.
double walk(const std::vector<std::uint8_t>& buf, std::size_t step) {
  std::uint64_t total = 0;
  std::size_t i = 0;
  auto start = std::chrono::steady_clock::now();
  for (std::size_t n = 0; n < kReads; ++n) {
    total += buf[i];
    i = (i + step) & kMask;         // an odd step visits every position before repeating
  }
  g_sink = total;                   // the result must exist before the clock is read
  auto stop = std::chrono::steady_clock::now();
  return std::chrono::duration<double, std::nano>(stop - start).count() / kReads;
}

int main() {
  // Constructing the vector writes every byte, so all the memory is really there
  // before any timing starts.
  std::vector<std::uint8_t> buf(kSize, 1);

  const std::size_t steps[] = {1, 64, 16449, 40000003};
  const char* labels[] = {"in order, step 1", "one cache line, step 64",
                          "over a page, step 16449", "far apart, step 40000003"};
  for (int s = 0; s < 4; ++s) {
    // Reading the step through a volatile hides its value from the optimizer, so
    // every measurement runs the same machine code and only the memory differs.
    volatile std::size_t hidden_step = steps[s];
    double best = 1e18;
    for (int rep = 0; rep < 3; ++rep) {
      double ns = walk(buf, hidden_step);
      if (ns < best) best = ns;     // best of three removes noise
    }
    if (g_sink != kReads) return 1; // every byte is 1, so the loop did read them
    std::printf("%-28s %7.2f ns per read\n", labels[s], best);
  }
  return 0;
}
```

## HOW TO TEST IT
```
python3 cache_timing.py
c++ -std=c++17 -O2 cache_timing.cpp -o cache_timing && ./cache_timing
```

Both were run for this key, three times each. The Python figures were stable to within a few percent. In C++
the figure for a step of 64 moved between 1.1 and 1.9 ns from run to run and the others held steady. The Python
version needs about 130 MB of memory and under ten seconds; the C++ version 256 MB and a few seconds.

Two earlier drafts of the C++ reference printed `0.00 ns per read` for every step. In the first the loop's total
was never used. In the second it was stored only in a local variable, and the optimizer was free to run the
whole loop after the second reading of the clock. The store to a `volatile` global fixes both. If the user's
C++ numbers are zero or implausibly small, this is why.

## MISTAKES TO LOOK FOR IN THE USER'S VERSION
- A buffer small enough to fit in the cache, so that every step measures the same.
- Timing that includes allocating the buffer or touching it for the first time. The sign is a first run
  several times slower than the second.
- Two different loops: `sum(buf)` or `for x in buf` for the in-order case and an indexed loop for the other.
  That measures the interpreter.
- A different number of reads in each case (the whole buffer at step 1 against the whole buffer at step
  4,096) with total times compared.
- One measurement of each, with no repeat.
- C++: a step that is a compile-time constant, which lets the compiler vectorize the in-order loop and
  compare different machine code.
- C++: timings of zero, from a loop the optimizer removed or moved.
- No prediction written down before the third measurement, which the lab asks for.
- An explanation that says "cache misses" and nothing about what a miss loads or why in-order reads avoid
  them.

## QUESTIONS TO ASK IN THE REVIEW
Ask these about their code, one at a time, before you tell them anything you found.

1. "What did you predict for your third step before you ran it, and how close were you?"
2. "Why is a step of 64 hardly slower than a step of 1, when on most machines each read is then in a
   different cache line?"
3. "What would your numbers look like with a 1 MB buffer, and why?" (All about the same: the whole buffer
   stays in cache.)
4. For C++: "Your slow case is a few nanoseconds per read, and one read from memory is supposed to take
   about a hundred. How can both be true?"

## PASS vs STRONG PASS at this level
- **Pass:** a sound method (large buffer touched first, one loop, equal reads, repeats), a clear difference,
  and an explanation in terms of cache lines.
- **Strong pass:** they also made and checked a prediction, can explain the step-64 result with the
  prefetcher, and can say what their slow figure does and does not measure.
