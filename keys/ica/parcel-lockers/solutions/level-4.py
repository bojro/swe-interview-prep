RANK = {"S": 0, "M": 1, "L": 2}


class LockerNetwork:
    """Level 4 reference: lockers can close, and a parcel that loses its locker
    moves or waits.

    Two helpers carry the level. `_settle(now)` opens every public method:
    expire first, then give waiting parcels a locker. `_place_waiting()` runs
    again after anything that empties, reopens or adds a locker."""

    def __init__(self):
        self.lockers = {}    # locker_id -> {"station", "size", "parcel", "closed"}
        self.delivered = {}  # station_id -> deliveries accepted so far
        self.parcels = {}    # parcel_id -> station, size, locker, status, deadline, extended
        self.codes = {}      # code -> parcel_id (kept forever; the status decides)

    def _pick_locker(self, station_id, size):
        """Smallest open, empty locker that fits, then lowest locker id."""
        fits = [
            (RANK[l["size"]], locker_id) for locker_id, l in self.lockers.items()
            if l["station"] == station_id and not l["closed"] and l["parcel"] is None
            and RANK[l["size"]] >= RANK[size]
        ]
        return min(fits)[1] if fits else None

    def _move(self, parcel_id, locker_id, status):
        """Take a parcel out of its locker (if any) and put it in `locker_id` (if any)."""
        p = self.parcels[parcel_id]
        if p["locker"] is not None:
            self.lockers[p["locker"]]["parcel"] = None
        if locker_id is not None:
            self.lockers[locker_id]["parcel"] = parcel_id
        p["locker"], p["status"] = locker_id, status

    def _place_waiting(self):
        # Dicts keep insertion order, so this walks parcels in delivery order.
        for parcel_id, p in self.parcels.items():
            if p["status"] == "waiting":
                locker_id = self._pick_locker(p["station"], p["size"])
                if locker_id is not None:
                    self._move(parcel_id, locker_id, "stored")

    def _settle(self, now):
        for parcel_id, p in self.parcels.items():
            live = p["status"] in ("stored", "waiting")
            if live and p["deadline"] is not None and p["deadline"] <= now:
                self._move(parcel_id, None, "expired")
        self._place_waiting()

    # ---- Level 1 ----

    def add_locker(self, locker_id, station_id, size, now=0):
        self._settle(now)
        if locker_id in self.lockers:
            return False
        self.lockers[locker_id] = {"station": station_id, "size": size, "parcel": None, "closed": False}
        self.delivered.setdefault(station_id, 0)
        self._place_waiting()
        return True

    def deliver(self, parcel_id, station_id, size, now=0, hold=None):
        self._settle(now)
        if parcel_id in self.parcels or station_id not in self.delivered:
            return None
        locker_id = self._pick_locker(station_id, size)
        if locker_id is None:
            return None
        self.delivered[station_id] += 1
        code = f"{station_id}-{self.delivered[station_id]}"
        self.parcels[parcel_id] = {
            "station": station_id, "size": size, "locker": None, "status": "stored",
            "deadline": None if hold is None else now + hold, "extended": False,
        }
        self._move(parcel_id, locker_id, "stored")
        self.codes[code] = parcel_id
        return code

    def pickup(self, code, now=0):
        self._settle(now)
        parcel_id = self.codes.get(code)
        if parcel_id is None or self.parcels[parcel_id]["status"] != "stored":
            return None
        self._move(parcel_id, None, "collected")
        self._place_waiting()
        return parcel_id

    def locate(self, parcel_id, now=0):
        self._settle(now)
        p = self.parcels.get(parcel_id)
        return p["locker"] if p else None

    # ---- Level 2 ----

    def station_report(self, station_id, now=0):
        self._settle(now)
        if station_id not in self.delivered:
            return None
        return [
            f"{locker_id}:{l['size']}:{'closed' if l['closed'] else l['parcel'] or '-'}"
            for locker_id, l in sorted(self.lockers.items()) if l["station"] == station_id
        ]

    def busiest_stations(self, n, now=0):
        self._settle(now)
        stored = {station_id: 0 for station_id in self.delivered}
        for p in self.parcels.values():
            if p["status"] == "stored":
                stored[p["station"]] += 1
        ranked = sorted(stored, key=lambda s: (-stored[s], s))
        return [f"{s}({stored[s]})" for s in ranked[:n]]

    # ---- Level 3 ----

    def parcel_status(self, parcel_id, now):
        self._settle(now)
        p = self.parcels.get(parcel_id)
        return p["status"] if p else None

    def extend(self, parcel_id, extra, now):
        self._settle(now)
        p = self.parcels.get(parcel_id)
        if p is None or p["status"] not in ("stored", "waiting"):
            return None
        if p["deadline"] is None or p["extended"]:
            return None
        p["deadline"] += extra
        p["extended"] = True
        return p["deadline"]

    # ---- Level 4 ----

    def close_locker(self, locker_id, now):
        self._settle(now)
        locker = self.lockers.get(locker_id)
        if locker is None or locker["closed"]:
            return None
        locker["closed"] = True
        parcel_id = locker["parcel"]
        if parcel_id is None:
            return []
        p = self.parcels[parcel_id]
        target = self._pick_locker(p["station"], p["size"])
        self._move(parcel_id, target, "waiting" if target is None else "stored")
        return [parcel_id, target]

    def reopen_locker(self, locker_id, now):
        self._settle(now)
        locker = self.lockers.get(locker_id)
        if locker is None or not locker["closed"]:
            return False
        locker["closed"] = False
        self._place_waiting()
        return True
