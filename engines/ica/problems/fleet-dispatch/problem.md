# Fleet Dispatch

Build the dispatch desk for a delivery depot: vehicles with a weight limit, delivery jobs waiting to go out, and the rules that decide which vehicle carries which job.

## What You're Building

A class called `Dispatcher`. It starts with vehicles, jobs and loading by hand, then lets the desk choose vehicles itself, then adds time (vehicles leave, deliver job by job, and reload themselves when they get back), and finally lets a vehicle break down in the middle of its route so that its remaining work has to be rehomed.

## Levels

1. **Vehicles and Jobs**: register vehicles and jobs, load and unload by hand
2. **Automatic Assignment**: tightest-fit vehicle choice, pending list, fleet summary
3. **Routes and Time**: every call carries a timestamp, vehicles leave, deliver one job after another, and reload on return
4. **Breakdowns**: a vehicle fails, its unfinished jobs are rehomed by rule, and it stays out of service until repaired

## Ground rules for every level

- Ids are non-empty, case-sensitive strings. Sort and compare them as plain strings.
- Weights, capacities and minutes are integers, at least 1.
- Arguments always have the right type. Handle only the failure cases each level names.
- A method that returns a list returns an empty list when there is nothing to list, unless the level says `None`.
