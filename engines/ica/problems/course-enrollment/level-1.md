# Level 1: Sections and Seats

Create sections, let students take a seat or queue for one, and let them leave again.

A section belongs to one course and has a fixed number of seats. A student has a **place** in a section when they hold a seat there or are on its waitlist. A student may have at most one place per course, across all of that course's sections.

## Operations

### `add_section(section_id, course, capacity)`
Create a section with `capacity` seats (at least 1). Return `True`, or `False` if the id is already in use.

### `enroll(student_id, section_id)`
Return `None` and change nothing if the section does not exist, or if the student already has a place in any section of the same course (this one included). Otherwise the student takes a free seat (return `"enrolled"`) or, if there is none, joins the back of the waitlist (return `"waitlisted"`).

### `drop(student_id, section_id)`
Remove the student's seat or waitlist spot. Return `True`, or `False` if the section does not exist or the student has no place in it. If this frees a seat and the waitlist is not empty, the student at the front of the waitlist takes the seat at once. The others keep their order.

### `get_roster(section_id)`
Return the ids of the seated students, sorted alphabetically. Return `None` if the section does not exist.

### `get_waitlist(section_id)`
Return the ids of the waiting students, front of the queue first. Return `None` if the section does not exist.

## Example

```
r = Registrar()
r.add_section("CS-A", "CS", 1)     # True
r.add_section("CS-B", "CS", 1)     # True
r.enroll("ann", "CS-A")            # "enrolled"
r.enroll("ben", "CS-A")            # "waitlisted"
r.enroll("ben", "CS-B")            # None  (ben already has a place in CS)
r.drop("ann", "CS-A")              # True  (ben takes the seat)
r.get_roster("CS-A")               # ["ben"]
r.drop("ann", "CS-A")              # False
```
