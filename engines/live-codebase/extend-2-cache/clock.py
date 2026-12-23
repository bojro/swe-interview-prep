"""Where the cache gets the time from. Tests and the demo use a clock they can move by hand."""
import time


class SystemClock:
    def now(self):
        return time.monotonic()


class ManualClock:
    def __init__(self, start=0.0):
        self._now = float(start)

    def now(self):
        return self._now

    def advance(self, seconds):
        self._now += seconds
