# Level 3: Attendees

Bookings now carry the people who attend them. That adds a second way to collide: a person cannot attend two bookings that overlap in time, even in different rooms.

People are plain strings and are not registered anywhere.

## Changes

### `book(booking_id, room_id, start, end, attendees)` (updated)
`attendees` is a list of person ids without duplicates, and may be empty. Tests from earlier levels call `book` with four arguments, so default it to nobody. `book` now also returns `False` if:
- there are more attendees than the room's capacity, or
- any attendee already attends a booking that overlaps the slot, in any room.

### `reschedule(booking_id, new_start, new_end)` (updated)
Also returns `False` if, in the new slot, any of the booking's attendees would overlap another booking they attend. The booking being moved still never blocks itself.

### `cancel(booking_id)` (updated)
A cancelled booking releases its attendees.

## New Operations

### `person_schedule(person_id)`
Return the bookings the person attends as strings `"<booking_id>@<room_id>:<start>-<end>"`, ordered by start time. Return `[]` if there are none.

### `find_slot(room_id, people, duration, earliest)`
Return the smallest time `t` with `t >= earliest` such that, from `t` up to `t + duration`, the room has no booking and none of the listed people attends any booking. `people` is a list of person ids without duplicates and may be empty. Return `None` if the room does not exist.

## Examples

```
desk.add_room("oak", 2)
desk.add_room("elm", 4)
desk.book("b1", "oak", 0, 60, ["ana", "bo"])     # True
desk.book("b2", "elm", 30, 90, ["bo"])           # False, bo is in b1 until 60
desk.book("b2", "elm", 60, 90, ["bo"])           # True
desk.book("b3", "oak", 90, 120, ["ana", "bo", "cy"])   # False, oak holds 2
desk.person_schedule("bo")                       # ["b1@oak:0-60", "b2@elm:60-90"]
desk.find_slot("elm", ["ana", "bo"], 30, 0)      # 90
```

## Constraints

- `find_rooms` and `next_free` still look at rooms only, not at people
- A failed call changes nothing
