class FlagService:
    """Reference solution, Level 4: configuration versions and rollback."""

    def __init__(self):
        # flag_id -> {"default": bool, "overrides": {user: bool},
        #             "rules": {rule_id: (attribute, value, enabled, priority)},
        #             "rollout": None or {"stages", "elapsed", "since"},
        #             "versions": [(time, cause, default, rules), ...]}
        self.flags = {}
        self.users = {}  # user_id -> {attribute: value}
        self.now = 0

    def _clock(self, timestamp):
        """Advance time, then finish every rollout that is due."""
        if timestamp is not None:
            self.now = max(self.now, timestamp)
        for flag in self.flags.values():
            rollout = flag["rollout"]
            if rollout and rollout["since"] is not None:
                finish = rollout["since"] + rollout["stages"][-1][0] - rollout["elapsed"]
                if finish <= self.now:
                    flag["default"], flag["rollout"] = True, None
                    self._snapshot(flag, finish, "rollout_complete")  # stamped when it finished
        return self.now

    def _snapshot(self, flag, when, cause):
        flag["versions"].append((when, cause, flag["default"], dict(flag["rules"])))

    def _percent(self, rollout):
        """Percentage in effect: running time excludes paused time."""
        elapsed = rollout["elapsed"]
        if rollout["since"] is not None:
            elapsed += self.now - rollout["since"]
        return max([percent for offset, percent in rollout["stages"] if offset <= elapsed], default=0)

    def _decide(self, flag_id, user_id):
        """Return (value, source) for a flag that exists, at self.now."""
        flag = self.flags[flag_id]
        if user_id in flag["overrides"]:
            return flag["overrides"][user_id], "override"
        attributes = self.users.get(user_id, {})
        rules = flag["rules"]
        for rule_id in sorted(rules, key=lambda r: (-rules[r][3], r)):
            attribute, value, enabled, _ = rules[rule_id]
            if attributes.get(attribute) == value:
                return enabled, "rule:" + rule_id
        bucket = sum(map(ord, flag_id + user_id)) % 100
        if flag["rollout"] and bucket < self._percent(flag["rollout"]):
            return True, "rollout"
        return flag["default"], "default"

    def create_flag(self, flag_id, enabled, timestamp=None):
        now = self._clock(timestamp)
        if flag_id in self.flags:
            return False
        self.flags[flag_id] = {"default": enabled, "overrides": {}, "rules": {}, "rollout": None, "versions": []}
        self._snapshot(self.flags[flag_id], now, "created")
        return True

    def set_enabled(self, flag_id, enabled, timestamp=None):
        now = self._clock(timestamp)
        flag = self.flags.get(flag_id)
        if flag is None:
            return False
        flag["default"], flag["rollout"] = enabled, None  # setting by hand ends any rollout
        self._snapshot(flag, now, "set_enabled")
        return True

    def set_override(self, flag_id, user_id, enabled, timestamp=None):
        self._clock(timestamp)
        flag = self.flags.get(flag_id)
        if flag is None:
            return False
        if enabled is None:
            return flag["overrides"].pop(user_id, None) is not None
        flag["overrides"][user_id] = enabled
        return True

    def is_enabled(self, flag_id, user_id, timestamp=None):
        self._clock(timestamp)
        return self._decide(flag_id, user_id)[0] if flag_id in self.flags else None

    def set_user(self, user_id, attributes, timestamp=None):
        self._clock(timestamp)
        is_new = user_id not in self.users
        self.users[user_id] = dict(attributes)
        return is_new

    def add_rule(self, flag_id, rule_id, attribute, value, enabled, priority, timestamp=None):
        now = self._clock(timestamp)
        flag = self.flags.get(flag_id)
        if flag is None or rule_id in flag["rules"]:
            return False
        flag["rules"][rule_id] = (attribute, value, enabled, priority)
        self._snapshot(flag, now, "add_rule")
        return True

    def explain(self, flag_id, user_id, timestamp=None):
        self._clock(timestamp)
        return self._decide(flag_id, user_id)[1] if flag_id in self.flags else None

    def start_rollout(self, flag_id, stages, timestamp=None):
        now = self._clock(timestamp)
        flag = self.flags.get(flag_id)
        if flag is None or flag["rollout"] or flag["default"]:
            return False
        flag["rollout"] = {"stages": stages, "elapsed": 0, "since": now}
        return True

    def pause_rollout(self, flag_id, timestamp=None):
        now = self._clock(timestamp)
        rollout = self.flags[flag_id]["rollout"] if flag_id in self.flags else None
        if not rollout or rollout["since"] is None:
            return False
        rollout["elapsed"] += now - rollout["since"]
        rollout["since"] = None
        return True

    def resume_rollout(self, flag_id, timestamp=None):
        now = self._clock(timestamp)
        rollout = self.flags[flag_id]["rollout"] if flag_id in self.flags else None
        if not rollout or rollout["since"] is not None:
            return False
        rollout["since"] = now
        return True

    def get_versions(self, flag_id, timestamp=None):
        self._clock(timestamp)
        if flag_id not in self.flags:
            return None
        versions = self.flags[flag_id]["versions"]
        return [f"{number}:{when}:{cause}" for number, (when, cause, _, _) in enumerate(versions, 1)]

    def rollback(self, flag_id, version, timestamp=None):
        now = self._clock(timestamp)
        flag = self.flags.get(flag_id)
        if flag is None or not 1 <= version < len(flag["versions"]):
            return False
        _, _, default, rules = flag["versions"][version - 1]
        flag["default"], flag["rules"], flag["rollout"] = default, dict(rules), None
        self._snapshot(flag, now, "rollback")
        return True
