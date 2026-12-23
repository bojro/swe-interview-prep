# Level 1: Lockers, Deliveries and Pickups

Track which locker holds which parcel, and hand out one pickup code per delivery.

Sizes are `"S"`, `"M"` and `"L"`, smallest to largest, and every `size` argument is one of them. A parcel fits a locker of the same size or larger. A station exists once its first locker has been added.

## Operations

### `add_locker(locker_id, station_id, size)`
Add an empty locker to a station. Return `True`, or `False` if a locker with this id already exists at any station.

### `deliver(parcel_id, station_id, size)`
Put a parcel into a locker at the station and return its pickup code. Among the station's empty lockers that fit, take the smallest size; among those, the lowest locker id.

The code is `"<station_id>-<k>"`, where `k` counts the deliveries this station has accepted, including this one: `"north-1"`, then `"north-2"`.

Return `None` if the station does not exist, if `deliver` accepted this `parcel_id` before (ids are never reused, even after pickup), or if no empty locker fits. Such a call uses up neither the parcel id nor a code number.

### `pickup(code)`
If `code` belongs to a parcel that is in a locker right now, empty the locker and return the parcel id. Otherwise return `None`. A code works once.

### `locate(parcel_id)`
Return the id of the locker holding the parcel right now, or `None` if the parcel is unknown or no longer in a locker.

## Examples

```
net.add_locker("A2", "north", "M")     # True
net.add_locker("A1", "north", "L")     # True
net.deliver("p1", "north", "S")        # "north-1", into A2
net.deliver("p2", "north", "L")        # "north-2", into A1
net.locate("p1")                       # "A2"
net.pickup("north-1")                  # "p1"
net.pickup("north-1")                  # None
```

## Constraints

- Ids contain only letters and digits and are compared as plain strings (`"A10"` comes before `"A2"`)
- A failed call changes nothing
