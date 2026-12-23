# pricecache: a read-through cache in front of the price service

The price service is the single place that knows what every item costs, and it is slow: about
300 ms per lookup. Tills and shelf-label printers ask for the same few hundred prices all day.
`ReadThroughCache` sits between them and the service so that most reads never leave the process.

## Run
    python3 .                  # a till reading one price while head office changes it
    python3 -m pytest -q

## Using it

    from cache import ReadThroughCache
    from source import PriceService

    service = PriceService({"bolt": 10, "nut": 4})
    cache = ReadThroughCache(service, ttl=30, capacity=500)

    cache.get("bolt")          # asks the service the first time, answers from memory after that
    cache.invalidate("bolt")   # forget one key
    cache.stats                # hits=... misses=... evictions=...
    "bolt" in cache, len(cache)

What it promises:

  * A value is served for at most `ttl` seconds after it was fetched from the source. The next
    read after that goes back to the source, so a price change reaches every caller within `ttl`.
  * The cache never holds more than `capacity` entries. When it is full, the least recently used
    entries are dropped first, so prices that are read all the time stay in.
  * If the source raises, `get` raises the same error and nothing new is stored.
  * `get` is the only method that talks to the source.

The source can be any object with a `lookup(key)` method. `source.PriceService` is a stand-in
that counts its calls, which is what the tests use.

## Time

The cache never reads the system clock directly. It takes a `clock` object with a `now()` method
that returns seconds. The default is `clock.SystemClock`. Tests and the demo pass a
`clock.ManualClock` and move it with `advance(seconds)`, so nothing here ever sleeps.

## How it fits together

    cache.py       ReadThroughCache, plus the Entry it stores per key and its Stats counters
    clock.py       SystemClock and ManualClock
    source.py      PriceService, the stand-in for the slow service
    __main__.py    the demo

## Running by hand (any OS)

Python 3.9 or newer. The only dependency is `pytest`. `run.sh` wraps the commands below.

macOS / Linux:

```
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m pytest -q          # tests  (./run.sh test)
.venv/bin/python .              # run it (./run.sh demo)
```

Windows (PowerShell):

```
py -3 -m venv .venv                    # or: python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m pytest -q
.venv\Scripts\python .
```

Reset to the original state. This discards every edit to the `.py` files in this folder:

```
# macOS / Linux  (same as ./run.sh reset)
rm -f ./*.py && cp -R .seed/. .
# Windows (PowerShell)
Remove-Item -Force *.py; Copy-Item -Force .seed\* .
```
