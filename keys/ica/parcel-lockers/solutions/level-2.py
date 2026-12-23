RANK = {"S": 0, "M": 1, "L": 2}


class LockerNetwork:
    """Level 2 reference: Level 1 plus the station report and the busiest stations."""

    def __init__(self):
        self.lockers = {}      # locker_id -> {"station", "size", "parcel"}
        self.delivered = {}    # station_id -> deliveries accepted so far
        self.used_ids = set()  # every parcel id ever accepted
        self.where = {}        # parcel_id -> locker_id, while stored
        self.codes = {}        # code -> parcel_id, while stored

    def _pick_locker(self, station_id, size):
        """Smallest empty locker that fits, then lowest locker id."""
        fits = [
            (RANK[l["size"]], locker_id) for locker_id, l in self.lockers.items()
            if l["station"] == station_id and l["parcel"] is None
            and RANK[l["size"]] >= RANK[size]
        ]
        return min(fits)[1] if fits else None

    # ---- Level 1 ----

    def add_locker(self, locker_id, station_id, size):
        if locker_id in self.lockers:
            return False
        self.lockers[locker_id] = {"station": station_id, "size": size, "parcel": None}
        self.delivered.setdefault(station_id, 0)
        return True

    def deliver(self, parcel_id, station_id, size):
        if parcel_id in self.used_ids or station_id not in self.delivered:
            return None
        locker_id = self._pick_locker(station_id, size)
        if locker_id is None:
            return None
        self.delivered[station_id] += 1
        code = f"{station_id}-{self.delivered[station_id]}"
        self.used_ids.add(parcel_id)
        self.lockers[locker_id]["parcel"] = parcel_id
        self.where[parcel_id] = locker_id
        self.codes[code] = parcel_id
        return code

    def pickup(self, code):
        parcel_id = self.codes.pop(code, None)
        if parcel_id is None:
            return None
        self.lockers[self.where.pop(parcel_id)]["parcel"] = None
        return parcel_id

    def locate(self, parcel_id):
        return self.where.get(parcel_id)

    # ---- Level 2 ----

    def station_report(self, station_id):
        if station_id not in self.delivered:
            return None
        return [
            f"{locker_id}:{l['size']}:{l['parcel'] or '-'}"
            for locker_id, l in sorted(self.lockers.items()) if l["station"] == station_id
        ]

    def busiest_stations(self, n):
        stored = {station_id: 0 for station_id in self.delivered}
        for l in self.lockers.values():
            if l["parcel"] is not None:
                stored[l["station"]] += 1
        ranked = sorted(stored, key=lambda s: (-stored[s], s))
        return [f"{s}({stored[s]})" for s in ranked[:n]]
