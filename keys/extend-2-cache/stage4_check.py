"""STAGE 4 CHECK. Interviewer eyes only. Not the candidate's file.

After the clock, copy this into the drill folder as test_stage4.py and run ./run.sh test.
It assumes the candidate added a `max_age` keyword to `get`. If they chose another name or
shape, read the scenarios below as a list of facts to check by hand instead.
"""
from cache import ReadThroughCache
from clock import ManualClock
from source import PriceService


def make(ttl=30, capacity=500):
    clock = ManualClock()
    service = PriceService({"bolt": 10, "nut": 4, "washer": 1})
    return clock, service, ReadThroughCache(service, ttl=ttl, capacity=capacity, clock=clock)


def test_checkout_and_browse_share_one_entry():
    clock, service, cache = make(ttl=30)
    assert cache.get("bolt") == 10                  # t=0, browse
    assert service.calls == 1
    clock.advance(4)
    service.set_price("bolt", 12)                   # t=4, head office
    clock.advance(1)
    assert cache.get("bolt", max_age=2) == 12       # t=5, checkout: 5s old is too old for it
    assert service.calls == 2
    clock.advance(1)
    assert cache.get("bolt") == 12                  # t=6, browse sees what checkout fetched
    assert cache.get("bolt", max_age=2) == 12       # t=6, checkout: 1s old is fine
    assert service.calls == 2


def test_browse_alone_still_waits_for_the_ttl():
    clock, service, cache = make(ttl=30)
    cache.get("bolt")
    service.set_price("bolt", 12)
    clock.advance(20)
    assert cache.get("bolt") == 10
    assert service.calls == 1


def test_ttl_is_the_ceiling():
    clock, service, cache = make(ttl=10)
    cache.get("bolt")
    service.set_price("bolt", 12)
    clock.advance(11)
    assert cache.get("bolt", max_age=60) == 12
    assert service.calls == 2


def test_max_age_zero_always_asks_and_still_stores():
    clock, service, cache = make(ttl=30)
    cache.get("bolt", max_age=0)
    cache.get("bolt", max_age=0)
    assert service.calls == 2
    cache.get("bolt")
    assert service.calls == 2


def test_stats_count_a_strict_refetch_as_a_miss():
    clock, service, cache = make(ttl=30)
    cache.get("bolt")
    clock.advance(5)
    cache.get("bolt", max_age=2)
    cache.get("bolt", max_age=2)
    assert (cache.stats.hits, cache.stats.misses) == (1, 2)


def test_a_strict_read_does_not_change_what_gets_evicted():
    clock, service, cache = make(ttl=30, capacity=2)
    cache.get("bolt")
    clock.advance(1)
    cache.get("nut")
    clock.advance(5)
    cache.get("bolt", max_age=2)                    # refetched, and also the most recently used
    clock.advance(1)
    cache.get("washer")
    assert "bolt" in cache
    assert "nut" not in cache
    assert len(cache) == 2
