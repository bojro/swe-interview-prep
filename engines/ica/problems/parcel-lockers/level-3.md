# Level 3: Time and Expiry

The network now knows the time, but only because every call says it. A parcel delivered with a hold time expires if nobody collects it, and gives its locker back.

## Changes

### Every earlier method gains a final argument `now`
`now` is an integer timestamp. From this level on every call passes it last, and it never decreases between calls. Tests from Levels 1 and 2 never pass it, so give it a default (`now=0`).

The signatures become `add_locker(locker_id, station_id, size, now)`, `pickup(code, now)`, `locate(parcel_id, now)`, `station_report(station_id, now)` and `busiest_stations(n, now)`.

### `deliver(parcel_id, station_id, size, now, hold)` (updated)
`hold` is a positive integer, or is left out. With a hold, the parcel's deadline is `now + hold`. Without one it never expires.

## Expiry

A parcel can be collected strictly before its deadline. For every call with `now >= deadline` it is expired:
- its locker is empty and `deliver` can use it,
- its pickup code no longer works,
- `locate` returns `None` for it, and `station_report` and `busiest_stations` leave it out,
- its parcel id stays used.

There is no clock in the background. Each call has to work out what has expired by its own `now` before it does anything else.

## New Operations

### `parcel_status(parcel_id, now)`
Return `"stored"`, `"collected"` or `"expired"`, or `None` for a parcel id that `deliver` never accepted.

### `extend(parcel_id, extra, now)`
Push a stored parcel's deadline back by `extra` (a positive integer) and return the new deadline. Return `None`, changing nothing, if the parcel is not stored right now, has no deadline, or was extended before. A parcel can be extended only once.

## Examples

```
net.add_locker("A1", "north", "S", 0)        # True
net.deliver("p1", "north", "S", 10, 50)      # "north-1", deadline 60
net.deliver("p2", "north", "S", 59, 50)      # None, A1 is still taken
net.extend("p1", 5, 59)                      # 65
net.parcel_status("p1", 64)                  # "stored"
net.deliver("p2", "north", "S", 65, 50)      # "north-2", p1 expired at 65
net.pickup("north-1", 66)                    # None
net.parcel_status("p1", 66)                  # "expired"
```
