class RoomBooking:
    """Level 3 reference: bookings carry attendees, and a person cannot be in
    two overlapping bookings, whatever the rooms."""

    def __init__(self):
        self.rooms = {}      # room_id -> capacity
        self.bookings = {}   # booking_id -> {"room", "start", "end", "people"}

    def _clashes(self, room_id, start, end, people, ignore=None):
        """True if the slot hits another booking through the room or a person."""
        for booking_id, b in self.bookings.items():
            if booking_id == ignore or not (start < b["end"] and b["start"] < end):
                continue
            if b["room"] == room_id or b["people"] & people:
                return True
        return False

    def _first_gap(self, room_id, people, duration, earliest):
        busy = sorted(
            (b["start"], b["end"]) for b in self.bookings.values()
            if b["room"] == room_id or b["people"] & people
        )
        t = earliest
        for s, e in busy:
            if e > t:
                if s >= t + duration:
                    break
                t = e
        return t

    # ---- Level 1 ----

    def add_room(self, room_id, capacity):
        if room_id in self.rooms:
            return False
        self.rooms[room_id] = capacity
        return True

    def book(self, booking_id, room_id, start, end, attendees=None):
        people = set(attendees or [])
        if booking_id in self.bookings or room_id not in self.rooms:
            return False
        if start >= end or len(people) > self.rooms[room_id]:
            return False
        if self._clashes(room_id, start, end, people):
            return False
        self.bookings[booking_id] = {"room": room_id, "start": start, "end": end, "people": people}
        return True

    def get_booking(self, booking_id):
        b = self.bookings.get(booking_id)
        return [b["room"], b["start"], b["end"]] if b else None

    def reschedule(self, booking_id, new_start, new_end):
        b = self.bookings.get(booking_id)
        if b is None or new_start >= new_end:
            return False
        if self._clashes(b["room"], new_start, new_end, b["people"], ignore=booking_id):
            return False
        b["start"], b["end"] = new_start, new_end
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
            if capacity >= min_capacity and not self._clashes(room_id, start, end, set())
        ]
        return [room_id for _, room_id in sorted(fits)]

    def next_free(self, room_id, duration, earliest):
        if room_id not in self.rooms:
            return None
        return self._first_gap(room_id, set(), duration, earliest)

    # ---- Level 3 ----

    def person_schedule(self, person_id):
        rows = sorted(
            (b["start"], b["end"], booking_id, b["room"])
            for booking_id, b in self.bookings.items() if person_id in b["people"]
        )
        return [f"{booking_id}@{room}:{s}-{e}" for s, e, booking_id, room in rows]

    def find_slot(self, room_id, people, duration, earliest):
        if room_id not in self.rooms:
            return None
        return self._first_gap(room_id, set(people), duration, earliest)
