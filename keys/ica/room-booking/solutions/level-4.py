class RoomBooking:
    """Level 4 reference. A series is only the list of booking ids it created.
    Each occurrence is an ordinary booking, so earlier methods work on it as is."""

    def __init__(self):
        self.rooms = {}      # room_id -> capacity
        self.bookings = {}   # booking_id -> {"room", "start", "end", "people"}
        self.series = {}     # series_id -> occurrence ids it created, in order

    def _clashes(self, room_id, start, end, people, ignore=()):
        """True if the slot hits a booking outside `ignore` through the room or a person."""
        for booking_id, b in self.bookings.items():
            if booking_id in ignore or not (start < b["end"] and b["start"] < end):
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
        if self._clashes(b["room"], new_start, new_end, b["people"], ignore=(booking_id,)):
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

    # ---- Level 4 ----

    def _remaining(self, series_id, from_number=1):
        ids = self.series[series_id][max(from_number, 1) - 1:]
        return [booking_id for booking_id in ids if booking_id in self.bookings]

    def book_series(self, series_id, room_id, start, end, interval, count, attendees=None):
        people = set(attendees or [])
        if series_id in self.series or room_id not in self.rooms:
            return None
        if count < 1 or start >= end or interval < end - start:
            return None
        slots = [(start + k * interval, end + k * interval) for k in range(count)]
        if len(people) > self.rooms[room_id]:
            return None
        if any(self._clashes(room_id, s, e, people) for s, e in slots):
            return None
        ids = [f"{series_id}#{k}" for k in range(1, count + 1)]
        for booking_id, (s, e) in zip(ids, slots):
            self.bookings[booking_id] = {"room": room_id, "start": s, "end": e, "people": set(people)}
        self.series[series_id] = ids
        return ids

    def cancel_series(self, series_id, from_number):
        if series_id not in self.series:
            return None
        doomed = self._remaining(series_id, from_number)
        for booking_id in doomed:
            del self.bookings[booking_id]
        return len(doomed)

    def shift_series(self, series_id, delta):
        ids = self._remaining(series_id) if series_id in self.series else []
        if not ids:
            return False
        own = set(ids)   # the series never blocks itself
        for booking_id in ids:
            b = self.bookings[booking_id]
            if self._clashes(b["room"], b["start"] + delta, b["end"] + delta, b["people"], own):
                return False
        for booking_id in ids:
            self.bookings[booking_id]["start"] += delta
            self.bookings[booking_id]["end"] += delta
        return True
