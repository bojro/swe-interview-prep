class Dispatcher:
    """Reference solution, Level 2: automatic assignment and fleet queries."""

    def __init__(self):
        self.vehicles = {}  # vehicle_id -> {"capacity": int, "jobs": [job ids in loading order]}
        self.jobs = {}      # job_id -> {"weight", "minutes", "state": "pending" or "assigned", "vehicle"}

    def _spare(self, vehicle):
        return vehicle["capacity"] - sum(self.jobs[job_id]["weight"] for job_id in vehicle["jobs"])

    def _place(self, job_id, vehicle_id):
        self.jobs[job_id].update(state="assigned", vehicle=vehicle_id)
        self.vehicles[vehicle_id]["jobs"].append(job_id)

    def _best(self, weight):
        """The assignment rule: tightest fit, then smallest vehicle id."""
        fits = [(self._spare(v), vid) for vid, v in self.vehicles.items() if self._spare(v) >= weight]
        return min(fits)[1] if fits else None

    def add_vehicle(self, vehicle_id, capacity):
        if vehicle_id in self.vehicles:
            return False
        self.vehicles[vehicle_id] = {"capacity": capacity, "jobs": []}
        return True

    def add_job(self, job_id, weight, minutes):
        if job_id in self.jobs:
            return False
        self.jobs[job_id] = {"weight": weight, "minutes": minutes, "state": "pending", "vehicle": None}
        return True

    def assign(self, job_id, vehicle_id):
        job, vehicle = self.jobs.get(job_id), self.vehicles.get(vehicle_id)
        if job is None or vehicle is None or job["state"] != "pending":
            return False
        if self._spare(vehicle) < job["weight"]:
            return False
        self._place(job_id, vehicle_id)
        return True

    def unassign(self, job_id):
        job = self.jobs.get(job_id)
        if job is None or job["state"] != "assigned":
            return False
        self.vehicles[job["vehicle"]]["jobs"].remove(job_id)
        job.update(state="pending", vehicle=None)
        return True

    def job_status(self, job_id):
        job = self.jobs.get(job_id)
        if job is None:
            return None
        return "assigned:" + job["vehicle"] if job["state"] == "assigned" else "pending"

    def auto_assign(self, job_id):
        job = self.jobs.get(job_id)
        if job is None or job["state"] != "pending":
            return None
        vehicle_id = self._best(job["weight"])
        if vehicle_id is not None:
            self._place(job_id, vehicle_id)
        return vehicle_id

    def pending_jobs(self):
        pending = [job_id for job_id, job in self.jobs.items() if job["state"] == "pending"]
        return sorted(pending, key=lambda job_id: (-self.jobs[job_id]["weight"], job_id))

    def fleet_summary(self):
        rows = [(self._spare(v) - v["capacity"], vid, v["capacity"]) for vid, v in self.vehicles.items()]
        return [f"{vid}:{-neg_load}/{capacity}" for neg_load, vid, capacity in sorted(rows)]
