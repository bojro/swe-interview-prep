class FlagService:
    """Reference solution, Level 2: user attributes and targeting rules."""

    def __init__(self):
        # flag_id -> {"default": bool, "overrides": {user: bool},
        #             "rules": {rule_id: (attribute, value, enabled, priority)}}
        self.flags = {}
        self.users = {}  # user_id -> {attribute: value}

    def _decide(self, flag_id, user_id):
        """Return (value, source) for a flag that exists."""
        flag = self.flags[flag_id]
        if user_id in flag["overrides"]:
            return flag["overrides"][user_id], "override"
        attributes = self.users.get(user_id, {})
        rules = flag["rules"]
        for rule_id in sorted(rules, key=lambda r: (-rules[r][3], r)):
            attribute, value, enabled, _ = rules[rule_id]
            if attributes.get(attribute) == value:
                return enabled, "rule:" + rule_id
        return flag["default"], "default"

    def create_flag(self, flag_id, enabled):
        if flag_id in self.flags:
            return False
        self.flags[flag_id] = {"default": enabled, "overrides": {}, "rules": {}}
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
        return self._decide(flag_id, user_id)[0] if flag_id in self.flags else None

    def set_user(self, user_id, attributes):
        is_new = user_id not in self.users
        self.users[user_id] = dict(attributes)
        return is_new

    def add_rule(self, flag_id, rule_id, attribute, value, enabled, priority):
        flag = self.flags.get(flag_id)
        if flag is None or rule_id in flag["rules"]:
            return False
        flag["rules"][rule_id] = (attribute, value, enabled, priority)
        return True

    def explain(self, flag_id, user_id):
        return self._decide(flag_id, user_id)[1] if flag_id in self.flags else None
