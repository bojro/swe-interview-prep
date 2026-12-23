# Level 3: Routes and Time

A loaded vehicle leaves the depot, delivers its jobs one after another, comes back, and takes more work if any is waiting.

## Timestamps

Every method, old and new, takes a final argument `timestamp`, in whole minutes, that never decreases between calls. Tests at this level always pass it. Make it optional (default `None`: the latest timestamp seen, or 0) so earlier calls still work.

There is no clock. **Every call, even one that fails, first brings the whole fleet up to date to its timestamp (deliveries and returns at exactly that time included), then does its own work.**

## Routes

A vehicle is **at the depot** or **on the road**. When it leaves at time `t`, it delivers the jobs on it in the order they were loaded, with no gaps: the first at `t` plus its minutes, the next at that time plus its own minutes, and so on. It is back at the depot at its last delivery time.

A job on a vehicle that has left is `"in_transit:<vehicle_id>"` until its delivery time. Then it is `"delivered:<time>"`, off the vehicle, and no longer part of its load.

## Reloading on return

At the moment a vehicle gets back, and only then, it reloads: go through the pending jobs in `pending_jobs()` order and load each one that still fits on this vehicle, skipping those that do not. If anything was loaded, the vehicle leaves again at that same moment. Otherwise it waits at the depot, empty.

One call may have to replay several round trips. Process returns in time order across the whole fleet, since vehicles share the pending list. On equal times the smaller vehicle id goes first.

A job that becomes pending during a call is not available to a vehicle that got back at or before that call's timestamp.

## New Operations

### `depart(vehicle_id, timestamp)`
Send the vehicle out now. Return the time it will be back. Return `None` and change nothing if the vehicle does not exist, is on the road, or carries no jobs.

### `vehicle_status(vehicle_id, timestamp)`
Return `"depot"` or `"on_route:<back_at>"`. Return `None` if the vehicle does not exist.

## Changes to earlier operations

- `assign` fails for a vehicle on the road, and the assignment rule only considers vehicles at the depot.
- `unassign` fails for jobs that are in transit or delivered.
- `fleet_summary` counts only undelivered jobs in a load.

## Example

```
d.add_vehicle("van1", 5, 0)
d.add_job("a", 5, 10, 0)
d.add_job("b", 3, 5, 0)
d.add_job("c", 2, 7, 0)
d.assign("a", "van1", 0)         # True
d.depart("van1", 0)              # 10
d.vehicle_status("van1", 10)     # "on_route:22"  (reloaded b and c at 10)
d.fleet_summary(16)              # ["van1:2/5"]
```
