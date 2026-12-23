# Level 4: Recurring Series

Add meetings that repeat. One call books a run of occurrences, and each occurrence is then an ordinary booking that can be changed or cancelled on its own.

## New Operations

### `book_series(series_id, room_id, start, end, interval, count, attendees)`
Book `count` occurrences in one room. Occurrence `k` (counting from 1) covers `start + (k - 1) * interval` up to `end + (k - 1) * interval`, has the booking id `"<series_id>#<k>"`, and gets its own copy of `attendees` (optional, as in `book`).

The call is all or nothing. If every occurrence passes the rules of `book`, create them all and return the list of new booking ids in order. Otherwise create nothing and return `None`. Also return `None` if `count < 1`, if `interval < end - start`, or if a series with this id was created before. Series ids are never reused, but a call that returns `None` does not use one up.

### `cancel_series(series_id, from_number)`
Cancel every remaining occurrence numbered `from_number` or higher. Return how many were cancelled (possibly `0`), or `None` if no such series was ever created.

### `shift_series(series_id, delta)`
Move every remaining occurrence by `delta` minutes (`delta` may be negative). All or nothing: if any occurrence, in its new slot, would collide with a booking outside this series, through the room or through an attendee, nothing moves and the call returns `False`. Slots held by the series' own occurrences never block the shift. Return `True` on success, and `False` if no such series was ever created or it has no remaining occurrences.

## Rules

- `get_booking`, `reschedule`, `cancel` and every query work on an occurrence through its booking id, and affect that occurrence only.
- A cancelled occurrence is gone for good. "Remaining" means not cancelled.
- Ids passed to `book` and `book_series` never contain `#`.

## Examples

```
desk.add_room("oak", 4)
desk.book_series("sync", "oak", 540, 600, 1440, 3)   # ["sync#1", "sync#2", "sync#3"]
desk.get_booking("sync#2")                           # ["oak", 1980, 2040]
desk.cancel("sync#2")                                # True
desk.shift_series("sync", 30)                        # True
desk.get_booking("sync#3")                           # ["oak", 3450, 3510]
desk.cancel_series("sync", 2)                        # 1
desk.book_series("sync", "oak", 0, 30, 60, 2)        # None, the id was used
```
