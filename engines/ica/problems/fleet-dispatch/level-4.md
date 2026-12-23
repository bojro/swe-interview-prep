# Level 4: Breakdowns

A vehicle can fail, at the depot or mid-route. Its unfinished jobs are rehomed by rule, and it is out of service until repaired. Level 3 rules, timestamps included, still apply.

## New Operations

### `report_breakdown(vehicle_id, timestamp)`
Return `None` and change nothing if the vehicle does not exist or is already broken. Otherwise, after the fleet has been brought up to date to `timestamp` as usual (so a return at exactly `timestamp`, with its reload and new departure, has already happened):

1. Jobs the vehicle delivered at or before `timestamp` stay delivered.
2. Every other job on it is **unfinished**: the loaded jobs if it was at the depot, the undelivered ones if it was on the road, including the one it was in the middle of delivering. Progress on that job is lost.
3. The vehicle becomes **broken**: empty, not on the road, and the return it was heading for never happens, so it does not reload.
4. The unfinished jobs are rehomed one at a time, in route order. For each, apply the assignment rule to the vehicles that are at the depot and not broken, as the fleet stands at that point (jobs rehomed earlier in this call count). If a vehicle is chosen, the job is loaded onto it after what it already carries and is `assigned`. If none can take it, the job becomes `pending`.

Return one string per unfinished job, in route order: `"<job_id>:<vehicle_id>"` if rehomed, `"<job_id>:pending"` if not. An empty list means there was nothing unfinished; the vehicle is broken all the same.

Nothing departs automatically. A rehomed job takes its full minutes again when it is delivered later.

### `repair(vehicle_id, timestamp)`
Put a broken vehicle back in service: at the depot, empty. It does not reload. Return `True`, or `False` if the vehicle does not exist or is not broken.

## Changes to earlier operations

- A broken vehicle cannot be loaded: `assign` to it fails and the assignment rule never chooses it.
- `depart` returns `None` for a broken vehicle.
- `vehicle_status` returns `"broken"`.
- `fleet_summary` still lists it, with load 0.

## Example

```
d.add_vehicle("van1", 10, 0)
d.add_vehicle("van2", 3, 0)
d.add_job("a", 2, 10, 0)
d.add_job("b", 3, 10, 0)
d.add_job("c", 4, 10, 0)
d.assign("a", "van1", 0)
d.assign("b", "van1", 0)
d.assign("c", "van1", 0)
d.depart("van1", 0)                # 30
d.report_breakdown("van1", 15)     # ["b:van2", "c:pending"]  (a was delivered at 10)
d.depart("van2", 20)               # 30
d.repair("van1", 25)               # True
d.auto_assign("c", 25)             # "van1"
d.job_status("b", 30)              # "delivered:30"
```
