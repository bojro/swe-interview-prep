# Level 3: Seat Offers

A freed seat is no longer handed over on the spot. It is offered to the next student in line, who has limited time to accept.

## Timestamps

Every method, old and new, takes a final argument `timestamp`, an integer that never decreases between calls. Tests at this level always pass it. Make it optional (default `None`, meaning the latest timestamp seen, or 0) so earlier calls still work.

There is no clock. **Every call, even one that fails, first applies all expiries due at or before its timestamp, then does its own work.**

## Offers

Each section has an offer window in minutes, initially 0. Whenever a seat is free and someone is waiting, the front student leaves the waitlist and

- takes the seat at once if the window is 0;
- otherwise gets an **offer** made at that moment (the timestamp of the call that freed the seat, or the expiry time if an expiry freed it), expiring `window` minutes later.

An offer holds the seat, so the seat is not free, and it is the holder's place in the course. The holder is on neither roster nor waitlist. An offer made at `t` with window `w` can be accepted from `t` to `t + w - 1`. At `t + w` it expires: the student loses the place entirely and the seat is free **at the expiry time**, so the next offer starts then, not when a call noticed. Apply due expiries by expiry time, then section id, then student id.

## New Operations

### `set_offer_window(section_id, minutes, timestamp)`
Set the window (0 or more) for offers made from now on. Outstanding offers keep their expiry. Return `True`, or `False` if the section does not exist.

### `accept(student_id, section_id, timestamp)`
The student takes the offered seat. Return `True`, or `False` if the section does not exist or the student holds no unexpired offer there.

## Changes to earlier operations

- `enroll`: a held seat is not free.
- `drop`: also declines an offer (returns `True`). The seat passes on at the drop's timestamp.
- `get_schedule`: an offer shows as `"<section_id>:offered:<expires_at>"`.
- `most_requested`: demand also counts offers. The tie-break still uses waitlist length only.
- `set_capacity`: fails if `capacity` is below seats taken plus offers.

## Example

```
r.add_section("CS-A", "CS", 1, 1)
r.set_offer_window("CS-A", 10, 1)   # True
r.enroll("ann", "CS-A", 1)          # "enrolled"
r.enroll("ben", "CS-A", 2)          # "waitlisted"
r.enroll("cat", "CS-A", 3)          # "waitlisted"
r.drop("ann", "CS-A", 5)            # True
r.get_schedule("ben", 5)            # ["CS-A:offered:15"]
r.get_schedule("cat", 15)           # ["CS-A:offered:25"]  (ben's lapsed at 15)
r.accept("ben", "CS-A", 16)         # False
```
