"""A till reading one price every two seconds while head office changes it."""
from cache import ReadThroughCache
from clock import ManualClock
from source import PriceService

TTL = 10
CHANGE_AT = 5
RUN_FOR = 30

if __name__ == "__main__":
    clock = ManualClock()
    service = PriceService({"bolt": 10})
    cache = ReadThroughCache(service, ttl=TTL, clock=clock)
    print(f"ttl {TTL}s. head office changes bolt from 10 to 12 at t={CHANGE_AT}s.")
    for t in range(RUN_FOR + 1):
        if t == CHANGE_AT:
            service.set_price("bolt", 12)
        if t % 2 == 0:
            before = service.calls
            price = cache.get("bolt")
            where = "asked the price service" if service.calls > before else "from the cache"
            print(f"t={t:>2}s  bolt={price}  {where}")
        clock.advance(1)
    print(cache.stats)
