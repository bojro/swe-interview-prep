# Level 2: Automatic Assignment

The desk can now choose a vehicle itself and report on the fleet. Level 1 behaviour is unchanged.

## The assignment rule

A vehicle's **spare capacity** is its capacity minus its load. It **can take** a job when its spare capacity is at least the job's weight.

Whenever the desk has to choose a vehicle for a job, it picks, among the vehicles that can take it, the one with the smallest spare capacity (the tightest fit). If several tie, it picks the smallest vehicle id.

Later levels use this rule again, by this name.

## New Operations

### `auto_assign(job_id)`
Choose a vehicle for a pending job with the assignment rule and load the job onto it. Return the chosen vehicle id. Return `None` and change nothing if the job does not exist, is not pending, or no vehicle can take it.

### `pending_jobs()`
Return the ids of all pending jobs, heaviest first. Jobs of equal weight are ordered by job id ascending.

### `fleet_summary()`
Return one string per vehicle, `"<vehicle_id>:<load>/<capacity>"`, with the largest load first. Vehicles with equal loads are ordered by vehicle id ascending.

## Example

```
d = Dispatcher()
d.add_vehicle("van1", 10)
d.add_vehicle("van2", 6)
d.add_job("sofa", 5, 30)
d.add_job("lamp", 2, 10)
d.add_job("desk", 5, 20)
d.add_job("safe", 40, 60)
d.auto_assign("lamp")        # "van2"  (spare 6 is tighter than spare 10)
d.pending_jobs()             # ["safe", "desk", "sofa"]
d.auto_assign("safe")        # None    (fits nowhere)
d.auto_assign("desk")        # "van1"  (van2 has only 4 spare)
d.auto_assign("sofa")        # "van1"
d.fleet_summary()            # ["van1:10/10", "van2:2/6"]
```
