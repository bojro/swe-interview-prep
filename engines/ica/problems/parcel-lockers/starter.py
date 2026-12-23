class LockerNetwork:
    """A network of parcel locker stations.

    Lockers and parcels have a size: "S", "M" or "L". A parcel fits a
    locker of its own size or larger. Each delivery gets a pickup code
    that opens its locker once.
    """

    def __init__(self):
        pass

    def add_locker(self, locker_id: str, station_id: str, size: str) -> bool:
        """Add an empty locker to a station. Returns False if the locker id is taken."""
        pass

    def deliver(self, parcel_id: str, station_id: str, size: str) -> str | None:
        """Store a parcel at the station. Returns its pickup code, or None if it cannot be stored."""
        pass

    def pickup(self, code: str) -> str | None:
        """Collect the parcel that the code belongs to. Returns the parcel id, or None."""
        pass

    def locate(self, parcel_id: str) -> str | None:
        """Return the id of the locker holding the parcel right now, or None."""
        pass
