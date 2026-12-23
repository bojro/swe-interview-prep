from typing import Optional


class Dispatcher:
    """Dispatch desk for a delivery depot.

    Vehicles have a weight capacity. Jobs have a weight and a delivery
    time in minutes, and are either pending or assigned to a vehicle.
    """

    def __init__(self):
        pass

    def add_vehicle(self, vehicle_id: str, capacity: int) -> bool:
        """Register an empty vehicle. Returns False if the id is taken."""
        pass

    def add_job(self, job_id: str, weight: int, minutes: int) -> bool:
        """Register a pending job. Returns False if the id is taken."""
        pass

    def assign(self, job_id: str, vehicle_id: str) -> bool:
        """Load a pending job onto a vehicle if it fits."""
        pass

    def unassign(self, job_id: str) -> bool:
        """Take an assigned job off its vehicle and make it pending again."""
        pass

    def job_status(self, job_id: str) -> Optional[str]:
        """Return "pending" or "assigned:<vehicle_id>". None if the job is unknown."""
        pass
