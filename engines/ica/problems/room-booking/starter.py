class RoomBooking:
    """Meeting rooms and the bookings made in them.

    Times are whole minutes. A booking covers start up to but not
    including end, and two bookings in one room may never overlap.
    """

    def __init__(self):
        pass

    def add_room(self, room_id: str, capacity: int) -> bool:
        """Create a room. Returns False if the id is already taken."""
        pass

    def book(self, booking_id: str, room_id: str, start: int, end: int) -> bool:
        """Create a booking. Returns False if it cannot be made."""
        pass

    def get_booking(self, booking_id: str) -> list | None:
        """Return [room_id, start, end], or None if there is no such booking."""
        pass

    def reschedule(self, booking_id: str, new_start: int, new_end: int) -> bool:
        """Move a booking to a new slot in the same room."""
        pass

    def cancel(self, booking_id: str) -> bool:
        """Delete a booking. Returns False if it does not exist."""
        pass
