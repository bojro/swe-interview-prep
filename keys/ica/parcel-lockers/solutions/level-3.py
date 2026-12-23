RANK = {"S": 0, "M": 1, "L": 2}


class LockerNetwork:
    """Level 3 reference: every call carries `now`, and parcels can expire.

    There is no clock, so each public method starts by expiring whatever is
    due. A parcel is one record with a status, so every method gets the same
    answer to "is it still here"."""

    def __init__(self):
        self.lockers = {}    # locker_id -> {"station", "size", "parcel"}
        self.delivered = {}  # station_id -> deliveries accepted so far
        self.parcels = {}    # parcel_id -> {"station", "locker", "status", "deadline", "extended"}
        self.codes = {}      # code -> parcel_id (kept forever; the status decides)

    def _leave(self, parcel_id, status):
        """Take a parcel out of its locker and give it its final status."""
        p = self.parcels[parcel_id]
        self.lockers[p["locker"]]["parcel"] = None
        p["locker"], p["status"] = None, status

    def _expire(self, now):
        for parcel_id, p in self.parcels.items():
            if p["status"] == "stored" and p["deadline"] is not None and p["deadline"] <= now:
                self._leave(parcel_id, "expired")

    def _pick_locker(self, station_id, size):
        """Smallest empty locker that fits, then lowest locker id."""
        fits = [
            (RANK[l["size"]], locker_id) for locker_id, l in self.lockers.items()
            if l["station"] == station_id and l["parcel"] is None
            and RANK[l["size"]] >= RANK[size]
        ]
        return min(fits)[1] if fits else None

    # ---- Level 1 ----

    def add_locker(self, locker_id, station_id, size, now=0):
        self._expire(now)
        if locker_id in self.lockers:
            return False
        self.lockers[locker_id] = {"station": station_id, "size": size, "parcel": None}
        self.delivered.setdefault(station_id, 0)
        return True

    def deliver(self, parcel_id, station_id, size, now=0, hold=None):
        self._expire(now)
        if parcel_id in self.parcels or station_id not in self.delivered:
            return None
        locker_id = self._pick_locker(station_id, size)
        if locker_id is None:
            return None
        self.delivered[station_id] += 1
        code = f"{station_id}-{self.delivered[station_id]}"
        self.parcels[parcel_id] = {
            "station": station_id, "locker": locker_id, "status": "stored",
            "deadline": None if hold is None else now + hold, "extended": False,
        }
        self.lockers[locker_id]["parcel"] = parcel_id
        self.codes[code] = parcel_id
        return code

    def pickup(self, code, now=0):
        self._expire(now)
        parcel_id = self.codes.get(code)
        if parcel_id is None or self.parcels[parcel_id]["status"] != "stored":
            return None
        self._leave(parcel_id, "collected")
        return parcel_id

    def locate(self, parcel_id, now=0):
        self._expire(now)
        p = self.parcels.get(parcel_id)
        return p["locker"] if p else None

    # ---- Level 2 ----

    def station_report(self, station_id, now=0):
        self._expire(now)
        if station_id not in self.delivered:
            return None
        return [
            f"{locker_id}:{l['size']}:{l['parcel'] or '-'}"
            for locker_id, l in sorted(self.lockers.items()) if l["station"] == station_id
        ]

    def busiest_stations(self, n, now=0):
        self._expire(now)
        stored = {station_id: 0 for station_id in self.delivered}
        for p in self.parcels.values():
            if p["status"] == "stored":
                stored[p["station"]] += 1
        ranked = sorted(stored, key=lambda s: (-stored[s], s))
        return [f"{s}({stored[s]})" for s in ranked[:n]]

    # ---- Level 3 ----

    def parcel_status(self, parcel_id, now):
        self._expire(now)
        p = self.parcels.get(parcel_id)
        return p["status"] if p else None

    def extend(self, parcel_id, extra, now):
        self._expire(now)
        p = self.parcels.get(parcel_id)
        if p is None or p["status"] != "stored" or p["deadline"] is None or p["extended"]:
            return None
        p["deadline"] += extra
        p["extended"] = True
        return p["deadline"]
