class FlagService:
    """Reference solution, Level 1: flags and per-user overrides."""

    def __init__(self):
        self.flags = {}  # flag_id -> {"default": bool, "overrides": {user_id: bool}}

    def create_flag(self, flag_id, enabled):
        if flag_id in self.flags:
            return False
        self.flags[flag_id] = {"default": enabled, "overrides": {}}
        return True

    def set_enabled(self, flag_id, enabled):
        flag = self.flags.get(flag_id)
        if flag is None:
            return False
        flag["default"] = enabled
        return True

    def set_override(self, flag_id, user_id, enabled):
        flag = self.flags.get(flag_id)
        if flag is None:
            return False
        if enabled is None:
            return flag["overrides"].pop(user_id, None) is not None
        flag["overrides"][user_id] = enabled
        return True

    def is_enabled(self, flag_id, user_id):
        flag = self.flags.get(flag_id)
        if flag is None:
            return None
        return flag["overrides"].get(user_id, flag["default"])
