class Dispatcher:
    """Reference solution, Level 1: vehicles, jobs and manual loading."""

    def __init__(self):
        self.vehicles = {}  # vehicle_id -> {"capacity": int, "jobs": [job ids in loading order]}
        self.jobs = {}      # job_id -> {"weight", "minutes", "state": "pending" or "assigned", "vehicle"}

    def _spare(self, vehicle):
        return vehicle["capacity"] - sum(self.jobs[job_id]["weight"] for job_id in vehicle["jobs"])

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
        job.update(state="assigned", vehicle=vehicle_id)
        vehicle["jobs"].append(job_id)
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
