# Level 2: Station Views

Add the two views an operator needs: what one station holds, and which stations are fullest.

## New Operations

### `station_report(station_id)`
Return one string per locker at the station, ordered by locker id ascending. Each string is `"<locker_id>:<size>:<parcel_id>"`, with `-` in place of the parcel id when the locker is empty. Return `None` if the station does not exist.

### `busiest_stations(n)`
Return up to `n` stations ranked by the number of parcels they hold right now, most first. Stations holding the same number are ordered by station id ascending. Stations holding nothing are included with `0`. Each entry is the string `"<station_id>(<count>)"`. `n` is always a positive integer; if there are fewer than `n` stations, return them all.

## Examples

```
net.add_locker("B2", "north", "M")
net.add_locker("B1", "north", "S")
net.add_locker("C1", "depot", "L")
net.deliver("p7", "north", "M")        # "north-1"
net.deliver("p3", "north", "S")        # "north-2"
net.station_report("north")            # ["B1:S:p3", "B2:M:p7"]
net.station_report("depot")            # ["C1:L:-"]
net.busiest_stations(2)                # ["north(2)", "depot(0)"]
net.pickup("north-1")                  # "p7"
net.busiest_stations(1)                # ["north(1)"]
```

## Constraints

- All ids are compared as plain strings
- Parcels that were picked up no longer count
- Neither view changes any state
