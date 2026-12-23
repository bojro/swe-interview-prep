# Room Booking

Build the booking desk for a floor of meeting rooms: rooms with a capacity, bookings that must not overlap, and the searches people run before they book.

## What You're Building

A class called `RoomBooking`. It starts with rooms and non-overlapping bookings, then grows search queries, attendees who cannot be in two meetings at once, and recurring booking series.

All times are whole numbers of minutes. A booking from `start` to `end` covers the minutes from `start` up to, but not including, `end`. A booking that ends at 600 and one that starts at 600 do not overlap.

## Levels

1. **Rooms and Bookings**: add rooms, book, reschedule, cancel
2. **Search**: free rooms for a slot, and a room's next free gap
3. **Attendees**: bookings carry people, and a person can only be in one place at a time
4. **Recurring Series**: book a repeating meeting in one call, then cancel or shift it
