"""A read-through cache: callers ask the cache, and the cache asks the source only when it has to."""
from clock import SystemClock


class Entry:
    """One cached value and the time it was last touched."""
    __slots__ = ("value", "stamp")

    def __init__(self, value, stamp):
        self.value = value
        self.stamp = stamp


class Stats:
    def __init__(self):
        self.hits = 0
        self.misses = 0
        self.evictions = 0

    def __repr__(self):
        return f"hits={self.hits} misses={self.misses} evictions={self.evictions}"


class ReadThroughCache:
    def __init__(self, source, ttl=30.0, capacity=500, clock=None):
        self._source = source
        self.ttl = ttl
        self.capacity = capacity
        self._clock = clock or SystemClock()
        self._entries = {}
        self.stats = Stats()

    def get(self, key):
        """The value for key: ours if we hold a fresh one, otherwise the source's."""
        now = self._clock.now()
        entry = self._entries.get(key)
        if entry is not None and self._is_fresh(entry, now):
            entry.stamp = now               # in use, so not a candidate for eviction
            self.stats.hits += 1
            return entry.value
        value = self._source.lookup(key)
        self.stats.misses += 1
        self._entries[key] = Entry(value, now)
        self._evict()
        return value

    def invalidate(self, key):
        """Forget key. The next get goes to the source."""
        self._entries.pop(key, None)

    def _is_fresh(self, entry, now):
        return now - entry.stamp < self.ttl

    def _evict(self):
        """Over capacity: drop whichever entries have gone longest without being touched."""
        while len(self._entries) > self.capacity:
            coldest = min(self._entries, key=lambda k: self._entries[k].stamp)
            del self._entries[coldest]
            self.stats.evictions += 1

    def __contains__(self, key):
        return key in self._entries

    def __len__(self):
        return len(self._entries)
