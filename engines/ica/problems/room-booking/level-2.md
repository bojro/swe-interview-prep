# Level 2: Search

Add the two questions people ask before they book: which rooms are free for this slot, and when is this room next free for long enough.

## New Operations

### `find_rooms(start, end, min_capacity)`
Return the ids of every room with capacity of at least `min_capacity` and no booking overlapping `start` to `end`. Order by capacity, smallest first, so the tightest fit leads. Rooms with equal capacity are ordered by room id, ascending. If `start >= end`, return `[]`.

### `next_free(room_id, duration, earliest)`
Return the smallest time `t` with `t >= earliest` such that the room has no booking overlapping `t` to `t + duration`. Return `None` if the room does not exist. `duration` is always a positive integer.

## Examples

```
desk.add_room("oak", 4)
desk.add_room("elm", 8)
desk.book("b1", "oak", 540, 600)
desk.book("b2", "oak", 480, 500)
desk.find_rooms(550, 580, 2)         # ["elm"]
desk.find_rooms(600, 630, 2)         # ["oak", "elm"]
desk.next_free("oak", 30, 490)       # 500
desk.next_free("oak", 45, 490)       # 600
```

## Constraints

- Ids are compared as plain strings (`"r10"` sorts before `"r2"`)
- Both queries see the current state only: cancelled bookings no longer count
- Neither query changes any state
