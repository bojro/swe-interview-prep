# INTERVIEWER KEY: lab, bounded blocking queue (Python or C++)

Sealed. Read privately when the user says they have finished the `bounded-queue` lab and asks for a review,
and not before. This is the written form of the most commonly reported concurrency interview task.

## WHAT A CORRECT SOLUTION DOES
- One lock protects the buffer. Every check of "full" or "empty" and every change to the buffer happens
  while holding it.
- put waits while the queue is full and get waits while it is empty. Each wait is inside a loop that
  rechecks the condition after waking.
- After put adds an item it wakes a waiting consumer. After get removes one it wakes a waiting producer.
- There is no polling and no sleep with a timeout standing in for a wait.
- The test uses several producers and several consumers, a capacity of one or two so that both waits happen
  constantly, a check that every item arrived exactly once, a check on the largest size reached, and a way
  for the consumers to stop.

## REFERENCE IMPLEMENTATION
The reference uses two condition variables on the one lock: "not full" for producers and "not empty" for
consumers. One condition variable is also correct if every change wakes all waiters. One condition variable
with a single wake-up is wrong, and it is the subtle bug in this lab: a consumer that has just taken an item
wakes another consumer and not the producer that was waiting for room. That consumer finds the queue empty
and sleeps again, and now every thread is asleep.

How visible the two classic bugs are depends on the test, and this was measured for this key with the Python
reference. With `if` in place of `while`, the test failed on 15 runs of 15 at a capacity of 5 (the queue
went over its capacity). With one condition variable and a single wake-up, the test passed 15 runs of 15 at
a capacity of 5 and hung on 6 runs of 6 at a capacity of 2; the C++ version with the same bug also hung on 6
of 6. The reference test therefore uses a capacity of 2. A hang is how this bug shows. Both reference
tests carry their own 30-second limit, so with this bug they fail with a message and exit; the user's own
test probably has no limit, so run it with one.

A solution built from two counting semaphores and a lock is a correct alternative if the semaphore is
acquired before the lock. The lab asks for condition variables, so ask them to explain the difference; do
not fail it.

**`bounded_queue.py`**

```python
import threading
import time
from collections import deque


class BoundedQueue:
    def __init__(self, capacity):
        if capacity < 1:
            raise ValueError('capacity must be at least 1')
        self._capacity = capacity
        self._items = deque()
        self._lock = threading.Lock()
        # Two condition variables that share the one lock.
        self._not_full = threading.Condition(self._lock)
        self._not_empty = threading.Condition(self._lock)
        self.high_water = 0            # largest size ever seen; used by the test

    def put(self, item):
        with self._lock:
            while len(self._items) >= self._capacity:
                self._not_full.wait()  # releases the lock while asleep
            self._items.append(item)
            self.high_water = max(self.high_water, len(self._items))
            self._not_empty.notify()

    def get(self):
        with self._lock:
            while not self._items:
                self._not_empty.wait()
            item = self._items.popleft()
            self._not_full.notify()
            return item


if __name__ == '__main__':
    # A small capacity on purpose: both waits happen constantly, which is what
    # exposes a queue that wakes the wrong thread.
    CAPACITY, PRODUCERS, CONSUMERS, PER_PRODUCER = 2, 4, 3, 2_500
    TIME_LIMIT = 30                    # seconds for the whole test
    STOP = object()
    q = BoundedQueue(CAPACITY)
    received = [[] for _ in range(CONSUMERS)]

    def produce(p):
        for i in range(PER_PRODUCER):
            q.put((p, i))

    def consume(c):
        while True:
            item = q.get()
            if item is STOP:
                return
            received[c].append(item)

    def stop_consumers():              # one stop marker for each consumer
        for _ in range(CONSUMERS):
            q.put(STOP)

    # Every thread is a daemon and all the joins share one deadline. A queue that
    # leaves threads asleep then fails an assertion below, and the program still
    # exits, where a plain join would wait for ever.
    deadline = time.monotonic() + TIME_LIMIT

    def all_finished(threads):
        for t in threads:
            t.join(timeout=max(0.0, deadline - time.monotonic()))
        return not any(t.is_alive() for t in threads)

    producers = [threading.Thread(target=produce, args=(p,), daemon=True) for p in range(PRODUCERS)]
    consumers = [threading.Thread(target=consume, args=(c,), daemon=True) for c in range(CONSUMERS)]
    # The stop markers go in from a thread of their own: a put that never returns
    # must not be able to hang the test itself.
    stopper = threading.Thread(target=stop_consumers, daemon=True)

    for t in producers + consumers:
        t.start()
    assert all_finished(producers), 'a producer is stuck'
    stopper.start()
    assert all_finished([stopper] + consumers), 'a consumer is stuck'

    got = sorted(item for items in received for item in items)
    want = [(p, i) for p in range(PRODUCERS) for i in range(PER_PRODUCER)]
    assert got == want, 'an item was lost or delivered twice'
    assert q.high_water <= CAPACITY, 'the queue went over its capacity'
    print('ok:', len(got), 'items, largest size', q.high_water, 'of', CAPACITY)
```

**`bounded_queue.cpp`**

```cpp
#include <chrono>
#include <condition_variable>
#include <cstddef>
#include <cstdio>
#include <cstdlib>
#include <deque>
#include <mutex>
#include <stdexcept>
#include <thread>
#include <utility>
#include <vector>

template <typename T>
class BoundedQueue {
 public:
  explicit BoundedQueue(std::size_t capacity) : capacity_(capacity) {
    // With no room at all every put would wait for ever.
    if (capacity == 0) throw std::invalid_argument("capacity must be at least 1");
  }

  void put(T item) {
    std::unique_lock<std::mutex> lock(mutex_);
    not_full_.wait(lock, [this] { return items_.size() < capacity_; });
    items_.push_back(std::move(item));
    if (items_.size() > high_water_) high_water_ = items_.size();
    lock.unlock();                 // wake the consumer after letting go of the mutex
    not_empty_.notify_one();
  }

  T get() {
    std::unique_lock<std::mutex> lock(mutex_);
    not_empty_.wait(lock, [this] { return !items_.empty(); });
    T item = std::move(items_.front());
    items_.pop_front();
    lock.unlock();
    not_full_.notify_one();
    return item;
  }

  std::size_t high_water() {
    std::lock_guard<std::mutex> lock(mutex_);
    return high_water_;
  }

 private:
  const std::size_t capacity_;
  std::mutex mutex_;
  std::condition_variable not_full_;
  std::condition_variable not_empty_;
  std::deque<T> items_;
  std::size_t high_water_ = 0;     // largest size ever seen; used by the test
};

int main() {
  const std::size_t kCapacity = 2;   // small on purpose: both waits happen constantly
  const int kProducers = 4, kConsumers = 3, kPerProducer = 25000;
  const int kStop = -1;

  // A queue with a wake-up bug leaves every thread asleep, and join would then
  // wait for ever. This detached thread ends the program with a message after
  // 30 seconds. On a good run main returns long before that.
  std::thread([] {
    std::this_thread::sleep_for(std::chrono::seconds(30));
    std::printf("FAILED: a thread is stuck (no result after 30 s)\n");
    std::fflush(stdout);
    std::_Exit(1);
  }).detach();

  bool rejected_zero = false;
  try {
    BoundedQueue<int> no_room(0);
  } catch (const std::invalid_argument&) {
    rejected_zero = true;
  }

  BoundedQueue<int> queue(kCapacity);
  std::vector<std::vector<int>> seen(kConsumers,
                                     std::vector<int>(kProducers * kPerProducer, 0));

  std::vector<std::thread> producers, consumers;
  for (int p = 0; p < kProducers; ++p) {
    producers.emplace_back([&, p] {
      for (int i = 0; i < kPerProducer; ++i) queue.put(p * kPerProducer + i);
    });
  }
  for (int c = 0; c < kConsumers; ++c) {
    consumers.emplace_back([&, c] {
      for (;;) {
        int item = queue.get();
        if (item == kStop) return;
        ++seen[c][item];           // each consumer writes only to its own row
      }
    });
  }
  for (auto& t : producers) t.join();
  for (int c = 0; c < kConsumers; ++c) queue.put(kStop);   // one for each consumer
  for (auto& t : consumers) t.join();

  bool ok = rejected_zero && queue.high_water() <= kCapacity;
  for (int item = 0; item < kProducers * kPerProducer; ++item) {
    int times = 0;
    for (int c = 0; c < kConsumers; ++c) times += seen[c][item];
    if (times != 1) ok = false;    // lost, or delivered twice
  }
  std::printf("%s: %d items, largest size %zu of %zu\n", ok ? "ok" : "FAILED",
              kProducers * kPerProducer, queue.high_water(), kCapacity);
  return ok ? 0 : 1;
}
```

## HOW TO TEST IT
```
python3 bounded_queue.py
c++ -std=c++17 -O2 -pthread bounded_queue.cpp -o bounded_queue && ./bounded_queue
c++ -std=c++17 -O1 -g -fsanitize=thread -pthread bounded_queue.cpp -o bq_tsan && ./bq_tsan
```

All three were run for this key (Python 3.15.2; Apple clang 21). Python printed `ok: 10000 items, largest size 2
of 2` on five runs in a row. Both C++ builds printed `ok: 100000 items, largest size 2 of 2`, and ThreadSanitizer
reported nothing.

The time limit was checked too. With the single-condition-variable bug put into each reference, the Python
test stopped after 30 seconds with `AssertionError: a producer is stuck` and the C++ test printed `FAILED: a
thread is stuck (no result after 30 s)`. Both exited with status 1, on two runs each.

For the user's version: run their test ten times in a row with a time limit of about thirty seconds a run. Then
run the test from the reference against their class, whatever their own test showed: a test with a large
capacity, or with one producer and one consumer, lets the single-wake-up bug through every time.

## MISTAKES TO LOOK FOR IN THE USER'S VERSION
- `if` where `while` is needed around a wait.
- One condition variable and a single wake-up (`notify()`, `notify_one()`) shared by producers and
  consumers.
- Python: two `threading.Condition()` objects created with no argument. Each then has its own lock, so put
  and get do not exclude each other. They must be built on one shared lock.
- The condition checked before the lock is taken, or the lock released between the check and the wait.
- A loop with `time.sleep` in place of a wait.
- get that never wakes producers. It passes any test in which the queue never fills.
- The consumer's real work done while holding the queue's lock.
- No way to stop: the test hangs, or uses daemon threads, never joins them, and exits with items
  unprocessed. With stop markers, there must be one for each consumer.
- A capacity of zero accepted, which makes every put wait for ever. Both references reject it.
- A test that cannot fail: one producer and one consumer, a capacity that is never reached or is large, no
  check for duplicates or for the largest size.
- A ready-made `queue.Queue` inside, which the lab rules out.
- C++: `wait` with no condition and no loop; `notify` called but the state changed outside the lock.

## QUESTIONS TO ASK IN THE REVIEW
Ask these about their code, one at a time, before you tell them anything you found.

1. "Change the `while` in get to an `if`. Describe a run with two consumers that now goes wrong."
2. "Why two condition variables? What can happen with one condition variable and a single wake-up?"
3. "How would you add a close() so that consumers stop without a stop marker?" (A closed flag under the same
   lock, checked in both loops; close sets it and wakes everyone; get returns or raises when the queue is
   closed and empty.)

## PASS vs STRONG PASS at this level
- **Pass:** correct waits in loops under one lock, both sides woken, and a test with several threads on each
  side that checks exactly-once delivery.
- **Strong pass:** they can also produce the failing interleavings for `if` and for the single condition
  variable, and their test was written to make those failures likely.
