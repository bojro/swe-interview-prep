# INTERVIEWER KEY: lab, show a data race, then fix it (Python or C++)

Sealed. Read privately when the user says they have finished the `data-race` lab and asks for a review, and
not before. The surprise in this lab is that the obvious broken program often gives the right total.

## WHAT A CORRECT SOLUTION DOES
- The broken version has several threads read a shared counter, add one and write it back with nothing to
  stop them interleaving. The total comes out below the expected value on most runs, by a different amount
  each time.
- The fixed version makes the read and the write one step as far as other threads can tell: a lock held
  around both, an atomic increment, or a private count in each thread added together after the threads are
  joined. It gives the exact total on every run.
- The explanation names the two steps that interleave (the read, and the write of a value computed from that
  read) and gives one concrete ordering of two threads that loses an update.

## REFERENCE IMPLEMENTATION
Python. A plain `counter += 1` in several threads has this bug, but on current CPython it rarely shows: the
interpreter lock is handed over only at certain points, and a loop of that shape can run for a long time
without a hand-over landing between the read and the write. Run for this key on Python 3.15 with the
interpreter lock: four threads of 200,000 plain increments lost nothing in repeated runs, while the version
below lost about three quarters of its updates every time. The reference widens the gap with `time.sleep(0)`
between the read and the write. A user who widens it another way (a function call between the two with
`sys.setswitchinterval(1e-6)`, or a free-threaded build with a plain `+=`) has done the lab.

C++. An unprotected `long` incremented by four threads. Built with `-O0` it lost most of its updates here.
Built with `-O2` the compiler turned each thread's loop into a single addition, and the totals came out as
exact multiples of one million (3,000,000 of 4,000,000 on one build): whole threads' work lost and nothing
in between. The race is the same; the optimizer changed how it looks. ThreadSanitizer reports it in either
build.

**`race.py`**

```python
import threading
import time

THREADS = 4
PER_THREAD = 5_000
EXPECTED = THREADS * PER_THREAD

counter = 0
lock = threading.Lock()


def unsafe():
    global counter
    for _ in range(PER_THREAD):
        value = counter        # read
        time.sleep(0)          # give up the CPU between the read and the write
        counter = value + 1    # write back a value that may be stale by now


def safe():
    global counter
    for _ in range(PER_THREAD):
        with lock:             # read and write are now one step to other threads
            value = counter
            time.sleep(0)
            counter = value + 1


def run(worker):
    global counter
    counter = 0
    threads = [threading.Thread(target=worker) for _ in range(THREADS)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    return counter


if __name__ == '__main__':
    lost = [EXPECTED - run(unsafe) for _ in range(5)]
    print('unsafe: updates lost in 5 runs:', lost)
    assert all(n > 0 for n in lost), 'the unsafe version should lose updates'

    for _ in range(20):
        assert run(safe) == EXPECTED
    print('safe: exact total of', EXPECTED, 'on 20 runs')
```

**`race.cpp`**

```cpp
#include <atomic>
#include <cstdio>
#include <mutex>
#include <thread>
#include <vector>

const int kThreads = 4;
const int kPerThread = 1000000;
const long kExpected = static_cast<long>(kThreads) * kPerThread;

long plain_counter = 0;            // shared, unprotected: a data race
long locked_counter = 0;           // shared, protected by counter_mutex
std::mutex counter_mutex;
std::atomic<long> atomic_counter{0};

void unsafe_worker() {
  for (int i = 0; i < kPerThread; ++i) {
    plain_counter = plain_counter + 1;        // load, add, store: three steps
  }
}

void mutex_worker() {
  for (int i = 0; i < kPerThread; ++i) {
    std::lock_guard<std::mutex> guard(counter_mutex);
    locked_counter = locked_counter + 1;
  }
}

void atomic_worker() {
  for (int i = 0; i < kPerThread; ++i) {
    atomic_counter.fetch_add(1);              // one indivisible step
  }
}

template <typename Fn>
void run(Fn worker) {
  std::vector<std::thread> threads;
  for (int i = 0; i < kThreads; ++i) threads.emplace_back(worker);
  for (auto& t : threads) t.join();
}

int main() {
  run(unsafe_worker);
  run(mutex_worker);
  run(atomic_worker);
  std::printf("expected %ld\n", kExpected);
  std::printf("unsafe   %ld (lost %ld)\n", plain_counter, kExpected - plain_counter);
  std::printf("mutex    %ld\n", locked_counter);
  std::printf("atomic   %ld\n", atomic_counter.load());
  return (locked_counter == kExpected && atomic_counter.load() == kExpected) ? 0 : 1;
}
```

## HOW TO TEST IT
```
python3 race.py
c++ -std=c++17 -O0 -pthread race.cpp -o race && ./race
c++ -std=c++17 -O1 -g -fsanitize=thread -pthread race.cpp -o race_tsan && ./race_tsan
```

Both were run for this key (Python 3.15.2; Apple clang 21 on an ARM Mac). `race.py` printed losses of about
15,000 out of 20,000 on each of five unsafe runs and then passed twenty safe runs. `race.cpp` at `-O0` printed
about 1.02 million for the unsafe counter and 4,000,000 for the mutex and atomic counters. The ThreadSanitizer build
printed `WARNING: ThreadSanitizer: data race` pointing at the line in `unsafe_worker`.

For the user's version: run the broken program five times and the fixed one twenty times. One run of each
proves nothing.

## MISTAKES TO LOOK FOR IN THE USER'S VERSION
- The broken version does not fail, and they either stop ("I could not reproduce it") or conclude that the
  language makes it safe. This is the main thing the lab is for. The bug is in the code; timing hides it.
- A lock that does not cover both steps: only the write is locked, or the read happens before the lock is
  taken.
- A lock that is not shared: created inside the worker function, so each thread has its own.
- The lock held around the whole loop. It is correct, and the threads now run one after another. Ask what
  that costs; it is fine if they can say.
- Threads started and joined one at a time, which removes the concurrency along with the bug.
- The total read before every thread has been joined.
- C++: the counter declared `volatile`. That forces a load and a store on each pass; it does not make the
  pair atomic.
- C++: built with optimization, totals that are round multiples of the per-thread count, taken as evidence
  that it works.
- An explanation at the level of "the threads collide", with no read step and write step.

## QUESTIONS TO ASK IN THE REVIEW
Ask these about their code, one at a time, before you tell them anything you found.

1. "Show me an ordering of two threads that loses exactly one update in your broken version."
2. "What does your fix cost when four threads run it at full speed, and how could you make it cheaper?"
   (Every increment waits for the lock or bounces a cache line between cores. Counting privately in each
   thread and adding once at the end avoids both.)
3. "Would the broken version still be wrong on a machine with one core?" (Yes. A thread can be switched out
   between its read and its write. It would fail less often.)

## PASS vs STRONG PASS at this level
- **Pass:** the broken version fails on most runs, the fix is right, and they can give the interleaving.
- **Strong pass:** they can also say why the obvious version was hard to break in their language, offer a
  second fix and compare what the two cost.
