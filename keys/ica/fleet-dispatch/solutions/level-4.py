class Dispatcher:
    """Reference solution, Level 4: breakdowns and repairs."""

    STATUS = {"pending": "pending", "assigned": "assigned:{vehicle}",
              "transit": "in_transit:{vehicle}", "delivered": "delivered:{due}"}

    def __init__(self):
        # vehicle_id -> {"capacity", "jobs": [undelivered job ids in route order],
        #                "back": None at the depot, else the return time, "broken": bool}
        self.vehicles = {}
        self.jobs = {}  # job_id -> {"weight", "minutes", "state", "vehicle", "due": delivery time}
        self.now = 0

    def _clock(self, timestamp):
        """Advance time, then replay returns in time order and mark deliveries."""
        if timestamp is not None:
            self.now = max(self.now, timestamp)
        while True:
            due = [(v["back"], vid) for vid, v in self.vehicles.items()
                   if v["back"] is not None and v["back"] <= self.now]
            if not due:
                break
            back, vehicle_id = min(due)  # earliest return first, then smallest id
            vehicle = self.vehicles[vehicle_id]
            self._deliver(vehicle, back)
            vehicle["back"] = None
            for job_id in self._pending():  # reload from the shared pending list
                if self._spare(vehicle) >= self.jobs[job_id]["weight"]:
                    self._place(job_id, vehicle_id)
            if vehicle["jobs"]:
                self._leave(vehicle, back)  # may create another return that is already due
        for vehicle in self.vehicles.values():
            self._deliver(vehicle, self.now)
        return self.now

    def _deliver(self, vehicle, when):
        for job_id in list(vehicle["jobs"]):
            if vehicle["back"] is not None and self.jobs[job_id]["due"] <= when:
                self.jobs[job_id]["state"] = "delivered"
                vehicle["jobs"].remove(job_id)

    def _leave(self, vehicle, when):
        for job_id in vehicle["jobs"]:
            when += self.jobs[job_id]["minutes"]
            self.jobs[job_id].update(state="transit", due=when)
        vehicle["back"] = when
        return when

    def _pending(self):
        pending = [job_id for job_id, job in self.jobs.items() if job["state"] == "pending"]
        return sorted(pending, key=lambda job_id: (-self.jobs[job_id]["weight"], job_id))

    def _spare(self, vehicle):
        return vehicle["capacity"] - sum(self.jobs[job_id]["weight"] for job_id in vehicle["jobs"])

    def _place(self, job_id, vehicle_id):
        self.jobs[job_id].update(state="assigned", vehicle=vehicle_id)
        self.vehicles[vehicle_id]["jobs"].append(job_id)

    def _best(self, weight):
        """The assignment rule: tightest fit among working vehicles at the depot, then smallest id."""
        fits = [(self._spare(v), vid) for vid, v in self.vehicles.items()
                if v["back"] is None and not v["broken"] and self._spare(v) >= weight]
        return min(fits)[1] if fits else None

    def add_vehicle(self, vehicle_id, capacity, timestamp=None):
        self._clock(timestamp)
        if vehicle_id in self.vehicles:
            return False
        self.vehicles[vehicle_id] = {"capacity": capacity, "jobs": [], "back": None, "broken": False}
        return True

    def add_job(self, job_id, weight, minutes, timestamp=None):
        self._clock(timestamp)
        if job_id in self.jobs:
            return False
        self.jobs[job_id] = {"weight": weight, "minutes": minutes, "state": "pending", "vehicle": None, "due": None}
        return True

    def assign(self, job_id, vehicle_id, timestamp=None):
        self._clock(timestamp)
        job, vehicle = self.jobs.get(job_id), self.vehicles.get(vehicle_id)
        if job is None or vehicle is None or job["state"] != "pending":
            return False
        if vehicle["back"] is not None or vehicle["broken"] or self._spare(vehicle) < job["weight"]:
            return False
        self._place(job_id, vehicle_id)
        return True

    def unassign(self, job_id, timestamp=None):
        self._clock(timestamp)
        job = self.jobs.get(job_id)
        if job is None or job["state"] != "assigned":
            return False
        self.vehicles[job["vehicle"]]["jobs"].remove(job_id)
        job.update(state="pending", vehicle=None)
        return True

    def job_status(self, job_id, timestamp=None):
        self._clock(timestamp)
        job = self.jobs.get(job_id)
        return None if job is None else self.STATUS[job["state"]].format(**job)

    def auto_assign(self, job_id, timestamp=None):
        self._clock(timestamp)
        job = self.jobs.get(job_id)
        if job is None or job["state"] != "pending":
            return None
        vehicle_id = self._best(job["weight"])
        if vehicle_id is not None:
            self._place(job_id, vehicle_id)
        return vehicle_id

    def pending_jobs(self, timestamp=None):
        self._clock(timestamp)
        return self._pending()

    def fleet_summary(self, timestamp=None):
        self._clock(timestamp)
        rows = [(self._spare(v) - v["capacity"], vid, v["capacity"]) for vid, v in self.vehicles.items()]
        return [f"{vid}:{-neg_load}/{capacity}" for neg_load, vid, capacity in sorted(rows)]

    def depart(self, vehicle_id, timestamp=None):
        now = self._clock(timestamp)
        vehicle = self.vehicles.get(vehicle_id)
        if vehicle is None or vehicle["back"] is not None or not vehicle["jobs"]:
            return None  # a broken vehicle is always empty, so it is covered too
        return self._leave(vehicle, now)

    def vehicle_status(self, vehicle_id, timestamp=None):
        self._clock(timestamp)
        vehicle = self.vehicles.get(vehicle_id)
        if vehicle is None:
            return None
        if vehicle["broken"]:
            return "broken"
        return "depot" if vehicle["back"] is None else f"on_route:{vehicle['back']}"

    def report_breakdown(self, vehicle_id, timestamp=None):
        self._clock(timestamp)
        vehicle = self.vehicles.get(vehicle_id)
        if vehicle is None or vehicle["broken"]:
            return None
        unfinished, vehicle["jobs"] = vehicle["jobs"], []  # after _clock: exactly the undelivered jobs
        vehicle["back"], vehicle["broken"] = None, True
        outcome = []
        for job_id in unfinished:
            self.jobs[job_id].update(state="pending", vehicle=None, due=None)
            rescuer = self._best(self.jobs[job_id]["weight"])
            if rescuer is not None:
                self._place(job_id, rescuer)
            outcome.append(f"{job_id}:{rescuer or 'pending'}")
        return outcome

    def repair(self, vehicle_id, timestamp=None):
        self._clock(timestamp)
        vehicle = self.vehicles.get(vehicle_id)
        if vehicle is None or not vehicle["broken"]:
            return False
        vehicle["broken"] = False
        return True
