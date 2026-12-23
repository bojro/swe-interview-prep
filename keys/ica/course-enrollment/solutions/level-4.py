class Registrar:
    """Reference solution, Level 4: combining sections and student history."""

    def __init__(self):
        self.sections = {}  # id -> course, capacity, window, enrolled set, offers {student: expires}, waitlist
        self.places = {}   # (student, course) -> section_id: one place per course
        self.history = {}  # student -> ["<time>:<section_id>:<event>", ...]
        self.now = 0

    def _clock(self, timestamp):
        """Advance time, then apply due expiries one at a time, earliest first."""
        if timestamp is not None:
            self.now = max(self.now, timestamp)
        while True:
            due = [(expires, sid, student) for sid, sec in self.sections.items()
                   for student, expires in sec["offers"].items() if expires <= self.now]
            if not due:
                return self.now
            expires, sid, student = min(due)
            sec = self.sections[sid]
            del sec["offers"][student]
            del self.places[(student, sec["course"])]
            self._note(student, expires, sid, "expired")
            self._fill(sid, expires)  # the seat passes on at the expiry time, not now

    def _note(self, student, when, sid, event):
        self.history.setdefault(student, []).append(f"{when}:{sid}:{event}")

    def _free(self, sec):
        return sec["capacity"] - len(sec["enrolled"]) - len(sec["offers"])

    def _fill(self, sid, when):
        sec = self.sections[sid]
        while sec["waitlist"] and self._free(sec) > 0:
            student, _ = sec["waitlist"].pop(0)
            if sec["window"] == 0:
                sec["enrolled"].add(student)
                self._note(student, when, sid, "enrolled")
            else:
                sec["offers"][student] = when + sec["window"]
                self._note(student, when, sid, "offered")

    def add_section(self, section_id, course, capacity, timestamp=None):
        self._clock(timestamp)
        if section_id in self.sections:
            return False
        self.sections[section_id] = {"course": course, "capacity": capacity, "window": 0,
                                     "enrolled": set(), "offers": {}, "waitlist": []}
        return True

    def enroll(self, student_id, section_id, timestamp=None):
        now = self._clock(timestamp)
        sec = self.sections.get(section_id)
        if sec is None or (student_id, sec["course"]) in self.places:
            return None
        self.places[(student_id, sec["course"])] = section_id
        if self._free(sec) > 0:
            sec["enrolled"].add(student_id)
            result = "enrolled"
        else:
            sec["waitlist"].append((student_id, now))
            result = "waitlisted"
        self._note(student_id, now, section_id, result)
        return result

    def drop(self, student_id, section_id, timestamp=None):
        now = self._clock(timestamp)
        sec = self.sections.get(section_id)
        if sec is None or self.places.get((student_id, sec["course"])) != section_id:
            return False
        sec["enrolled"].discard(student_id)
        sec["offers"].pop(student_id, None)
        sec["waitlist"] = [entry for entry in sec["waitlist"] if entry[0] != student_id]
        del self.places[(student_id, sec["course"])]
        self._note(student_id, now, section_id, "dropped")
        self._fill(section_id, now)
        return True

    def get_roster(self, section_id, timestamp=None):
        self._clock(timestamp)
        sec = self.sections.get(section_id)
        return None if sec is None else sorted(sec["enrolled"])

    def get_waitlist(self, section_id, timestamp=None):
        self._clock(timestamp)
        sec = self.sections.get(section_id)
        return None if sec is None else [student for student, _ in sec["waitlist"]]

    def get_schedule(self, student_id, timestamp=None):
        self._clock(timestamp)
        lines = []
        for sid in sorted(self.sections):
            sec = self.sections[sid]
            waiting = [student for student, _ in sec["waitlist"]]
            if student_id in sec["enrolled"]:
                lines.append(f"{sid}:enrolled")
            elif student_id in sec["offers"]:
                lines.append(f"{sid}:offered:{sec['offers'][student_id]}")
            elif student_id in waiting:
                lines.append(f"{sid}:waitlist:{waiting.index(student_id) + 1}")
        return lines

    def most_requested(self, n, timestamp=None):
        self._clock(timestamp)
        rows = []
        for sid, sec in self.sections.items():
            demand = len(sec["enrolled"]) + len(sec["offers"]) + len(sec["waitlist"])
            rows.append((-demand, -len(sec["waitlist"]), sid))
        return [f"{sid}({-demand})" for demand, _, sid in sorted(rows)[:n]]

    def set_capacity(self, section_id, capacity, timestamp=None):
        now = self._clock(timestamp)
        sec = self.sections.get(section_id)
        if sec is None or capacity < len(sec["enrolled"]) + len(sec["offers"]):
            return False
        sec["capacity"] = capacity
        self._fill(section_id, now)
        return True

    def set_offer_window(self, section_id, minutes, timestamp=None):
        self._clock(timestamp)
        if section_id not in self.sections:
            return False
        self.sections[section_id]["window"] = minutes
        return True

    def accept(self, student_id, section_id, timestamp=None):
        now = self._clock(timestamp)
        sec = self.sections.get(section_id)
        if sec is None or student_id not in sec["offers"]:
            return False
        del sec["offers"][student_id]
        sec["enrolled"].add(student_id)
        self._note(student_id, now, section_id, "enrolled")
        return True

    def combine(self, target_id, source_id, timestamp=None):
        now = self._clock(timestamp)
        target, source = self.sections.get(target_id), self.sections.get(source_id)
        if target is None or source is None or target is source or target["course"] != source["course"]:
            return False
        moved = sorted(source["enrolled"]) + sorted(source["offers"]) + [s for s, _ in source["waitlist"]]
        target["capacity"] += source["capacity"]
        target["enrolled"] |= source["enrolled"]
        target["offers"].update(source["offers"])
        # Stable sort with target entries first: earliest join time wins, the target wins ties.
        target["waitlist"] = sorted(target["waitlist"] + source["waitlist"], key=lambda entry: entry[1])
        del self.sections[source_id]
        for student in moved:
            self.places[(student, target["course"])] = target_id
            self._note(student, now, target_id, "moved")
        self._fill(target_id, now)
        return True

    def get_history(self, student_id, timestamp=None):
        self._clock(timestamp)
        return list(self.history.get(student_id, []))
