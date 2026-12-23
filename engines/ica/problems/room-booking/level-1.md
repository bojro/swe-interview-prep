# Level 1: Rooms and Bookings

Keep a set of rooms and the bookings made in them. Two bookings in the same room may never overlap.

Times are integers (minutes). A booking covers `start` up to but not including `end`, so bookings that only touch (one ends at 600, the next starts at 600) do not overlap.

## Operations

### `add_room(room_id, capacity)`
Create a room. Return `True`, or `False` if a room with this id already exists. `capacity` is always a positive integer.

### `book(booking_id, room_id, start, end)`
Create a booking and return `True`. Return `False` if a booking with this id currently exists, the room does not exist, `start >= end`, or the slot overlaps another booking in the same room.

### `get_booking(booking_id)`
Return `[room_id, start, end]`, or `None` if there is no such booking.

### `reschedule(booking_id, new_start, new_end)`
Move a booking to a new slot in the same room and return `True`. Return `False` if the booking does not exist, `new_start >= new_end`, or the new slot overlaps a different booking in that room. The booking's own current slot never blocks the move.

### `cancel(booking_id)`
Delete a booking. Return `True` if it existed, `False` otherwise. A cancelled id can be used again.

## Examples

```
desk = RoomBooking()
desk.add_room("oak", 4)                 # True
desk.book("b1", "oak", 540, 600)        # True
desk.book("b2", "oak", 570, 630)        # False, overlaps b1
desk.book("b2", "oak", 600, 660)        # True, touching is allowed
desk.reschedule("b1", 500, 580)         # True
desk.get_booking("b1")                  # ["oak", 500, 580]
desk.cancel("b2")                       # True
desk.get_booking("b2")                  # None
```

## Constraints

- The same slot can be booked in two different rooms
- A failed call changes nothing
