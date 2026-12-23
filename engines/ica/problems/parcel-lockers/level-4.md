# Level 4: Out of Service

An operator can close a locker, even a full one, and reopen it later. A parcel whose locker closes moves to another locker at the same station if one fits, and otherwise waits.

## New Operations

### `close_locker(locker_id, now)`
Return `None` if the locker does not exist or is already closed. Otherwise close it and return:
- `[]` if it was empty,
- `[parcel_id, new_locker_id]` if its parcel moved. The new locker is picked by the Level 1 delivery rule, at the same station,
- `[parcel_id, None]` if no locker can take the parcel. The parcel is now waiting.

### `reopen_locker(locker_id, now)`
Put a closed locker back in service. Return `True`, or `False` if the locker does not exist or is not closed.

## Rules

**Closed lockers** are empty, never receive a parcel, and appear in `station_report` as `"<locker_id>:<size>:closed"`.

**A moved parcel** keeps its pickup code, its deadline and its place in delivery order (the order of the successful `deliver` calls).

**A waiting parcel** is in no locker. `parcel_status` returns `"waiting"`, `locate` returns `None`, `busiest_stations` does not count it, and `pickup` with its code returns `None` (the code works again once the parcel is back in a locker). Its deadline keeps running, so it can expire while waiting, and `extend` works on it as on a stored parcel.

**Placement.** State changes only during calls, in this order:
1. At the start of every call, expire each stored or waiting parcel whose deadline is at or before `now`.
2. Then, before the call's own work, take the waiting parcels in delivery order. Each one gets a locker by the delivery rule if an open, empty locker at its station fits it. Otherwise it keeps waiting and the next is tried.
3. If the call's own work emptied, reopened or added a locker (`pickup`, `reopen_locker`, `add_locker`), repeat step 2 afterwards.

Placement happens only at these points, never at the moment a deadline passed between calls. New deliveries never wait: `deliver` still returns `None` when nothing fits.

## Examples

```
net.add_locker("A1", "north", "M", 0)
net.add_locker("A2", "north", "S", 0)
net.deliver("p1", "north", "S", 1)         # "north-1", in A2
net.deliver("p2", "north", "M", 2)         # "north-2", in A1
net.close_locker("A2", 3)                  # ["p1", None]
net.pickup("north-2", 4)                   # "p2", and p1 moves into A1
net.locate("p1", 4)                        # "A1"
net.close_locker("A1", 5)                  # ["p1", None]
net.reopen_locker("A2", 6)                 # True, p1 moves into A2
```
