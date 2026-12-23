from typing import Optional


class FlagService:
    """A feature-flag service.

    Each flag has a default state (on or off) that applies to every user.
    An override pins the flag on or off for one user.
    """

    def __init__(self):
        pass

    def create_flag(self, flag_id: str, enabled: bool) -> bool:
        """Create a flag with this default state. Returns False if the id is taken."""
        pass

    def set_enabled(self, flag_id: str, enabled: bool) -> bool:
        """Set the flag's default state. Returns False if the flag is unknown."""
        pass

    def set_override(self, flag_id: str, user_id: str, enabled: Optional[bool]) -> bool:
        """Pin the flag on or off for one user, or remove the pin when enabled is None."""
        pass

    def is_enabled(self, flag_id: str, user_id: str) -> Optional[bool]:
        """Return the user's override if set, else the default. None if the flag is unknown."""
        pass
