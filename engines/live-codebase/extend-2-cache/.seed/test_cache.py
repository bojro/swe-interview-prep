from cache import ReadThroughCache
from clock import ManualClock
from source import PriceService


def make(ttl=10, capacity=500):
    clock = ManualClock()
    service = PriceService({"bolt": 10, "nut": 4, "washer": 1})
    return clock, service, ReadThroughCache(service, ttl=ttl, capacity=capacity, clock=clock)


def test_second_read_comes_from_the_cache():
    clock, service, cache = make()
    assert cache.get("bolt") == 10
    assert cache.get("bolt") == 10
    assert service.calls == 1


def test_price_change_is_seen_after_the_ttl():
    clock, service, cache = make(ttl=10)
    assert cache.get("bolt") == 10
    service.set_price("bolt", 12)
    clock.advance(11)
    assert cache.get("bolt") == 12


def test_full_cache_drops_the_least_recently_used():
    clock, service, cache = make(capacity=2)
    cache.get("bolt")
    clock.advance(1)
    cache.get("nut")
    clock.advance(1)
    cache.get("bolt")               # bolt is now the more recently used of the two
    clock.advance(1)
    cache.get("washer")             # a third key: one of the first two has to go
    assert "bolt" in cache
    assert "nut" not in cache


def test_price_change_reaches_a_till_that_keeps_reading():
    """A till reads the same price every second for half a minute. The price changed at the start."""
    clock, service, cache = make(ttl=10)
    assert cache.get("bolt") == 10
    service.set_price("bolt", 12)
    for _ in range(30):
        clock.advance(1)
        price = cache.get("bolt")
    assert price == 12
