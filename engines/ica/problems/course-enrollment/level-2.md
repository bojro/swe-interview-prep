# Level 2: Schedules and Demand

Report on students and sections, and let a section's capacity change. Level 1 behaviour is unchanged.

## New Operations

### `get_schedule(student_id)`
Return one string per place the student has, sorted by section id: `"<section_id>:enrolled"` for a seat, `"<section_id>:waitlist:<position>"` for a waitlist spot, where the front of the queue is position 1. Return an empty list for a student with no places, including one never seen before.

### `most_requested(n)`
Rank the sections by demand and return the first `n` (`n` is at least 1; return all if there are fewer), each as `"<section_id>(<demand>)"`. Demand is seats taken plus waitlist length.

Order: higher demand first. On equal demand, the longer waitlist first. If still equal, the smaller section id first. Sections with demand 0 are ranked too.

### `set_capacity(section_id, capacity)`
Set the number of seats (at least 1). Return `False` and change nothing if the section does not exist or `capacity` is less than the number of seats taken; equal is allowed. Otherwise return `True`. If seats are now free, students take them from the front of the waitlist, in order, until the seats or the waitlist run out.

## Example

```
r = Registrar()
r.add_section("CS-A", "CS", 1)
r.add_section("MA-A", "MATH", 3)
r.enroll("ann", "CS-A")            # "enrolled"
r.enroll("ben", "CS-A")            # "waitlisted"
r.enroll("cat", "CS-A")            # "waitlisted"
r.enroll("cat", "MA-A")            # "enrolled"
r.get_schedule("cat")              # ["CS-A:waitlist:2", "MA-A:enrolled"]
r.most_requested(2)                # ["CS-A(3)", "MA-A(1)"]
r.set_capacity("CS-A", 2)          # True  (ben takes the new seat)
r.get_schedule("cat")              # ["CS-A:waitlist:1", "MA-A:enrolled"]
r.set_capacity("CS-A", 1)          # False (two seats are taken)
```
