class RoomBooking:
    """Level 2 reference: Level 1 plus free-room search and the next free gap."""

    def __init__(self):
        self.rooms = {}      # room_id -> capacity
        self.bookings = {}   # booking_id -> [room_id, start, end]

    def _room_is_free(self, room_id, start, end, ignore=None):
        for booking_id, (room, s, e) in self.bookings.items():
            if booking_id != ignore and room == room_id and start < e and s < end:
                return False
        return True

    # ---- Level 1 ----

    def add_room(self, room_id, capacity):
        if room_id in self.rooms:
            return False
        self.rooms[room_id] = capacity
        return True

    def book(self, booking_id, room_id, start, end):
        if booking_id in self.bookings or room_id not in self.rooms:
            return False
        if start >= end or not self._room_is_free(room_id, start, end):
            return False
        self.bookings[booking_id] = [room_id, start, end]
        return True

    def get_booking(self, booking_id):
        booking = self.bookings.get(booking_id)
        return list(booking) if booking else None

    def reschedule(self, booking_id, new_start, new_end):
        booking = self.bookings.get(booking_id)
        if booking is None or new_start >= new_end:
            return False
        if not self._room_is_free(booking[0], new_start, new_end, ignore=booking_id):
            return False
        booking[1], booking[2] = new_start, new_end
        return True

    def cancel(self, booking_id):
        if booking_id not in self.bookings:
            return False
        del self.bookings[booking_id]
        return True

    # ---- Level 2 ----

    def find_rooms(self, start, end, min_capacity):
        if start >= end:
            return []
        fits = [
            (capacity, room_id) for room_id, capacity in self.rooms.items()
            if capacity >= min_capacity and self._room_is_free(room_id, start, end)
        ]
        return [room_id for _, room_id in sorted(fits)]

    def next_free(self, room_id, duration, earliest):
        if room_id not in self.rooms:
            return None
        t = earliest
        for s, e in sorted((s, e) for room, s, e in self.bookings.values() if room == room_id):
            if e > t:
                if s >= t + duration:
                    break
                t = e
        return t
