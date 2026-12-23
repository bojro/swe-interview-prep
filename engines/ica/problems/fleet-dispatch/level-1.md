# Level 1: Vehicles and Jobs

Register vehicles and delivery jobs, and load jobs onto vehicles by hand.

A vehicle has a **capacity**, the most weight it can carry. A job has a **weight** and the **minutes** it takes to deliver (stored now, used from Level 3). A vehicle's **load** is the total weight of the jobs on it. A job is either `pending` (waiting at the depot) or `assigned` (loaded on a vehicle).

## Operations

### `add_vehicle(vehicle_id, capacity)`
Register an empty vehicle. Return `True`, or `False` if the id is already in use.

### `add_job(job_id, weight, minutes)`
Register a pending job. Return `True`, or `False` if the id is already in use.

### `assign(job_id, vehicle_id)`
Load a pending job onto a vehicle. Return `True`. Return `False` and change nothing if the job or the vehicle does not exist, the job is not pending, or the vehicle's load plus the job's weight would exceed its capacity. A load equal to the capacity is allowed.

### `unassign(job_id)`
Take an assigned job off its vehicle and make it pending again. Return `True`, or `False` if the job does not exist or is not assigned.

### `job_status(job_id)`
Return `"pending"` or `"assigned:<vehicle_id>"`. Return `None` if the job does not exist.

## Example

```
d = Dispatcher()
d.add_vehicle("van1", 10)        # True
d.add_job("sofa", 7, 30)         # True
d.add_job("lamp", 2, 10)         # True
d.add_job("desk", 4, 20)         # True
d.assign("sofa", "van1")         # True
d.assign("desk", "van1")         # False  (7 + 4 is more than 10)
d.assign("lamp", "van1")         # True
d.job_status("lamp")             # "assigned:van1"
d.unassign("sofa")               # True
d.assign("desk", "van1")         # True
d.job_status("sofa")             # "pending"
d.add_job("sofa", 1, 5)          # False
```
