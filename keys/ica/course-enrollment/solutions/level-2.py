class Registrar:
    """Reference solution, Level 2: schedules, demand ranking, capacity changes."""

    def __init__(self):
        self.sections = {}  # section_id -> {"course", "capacity", "enrolled": set, "waitlist": list}
        self.places = {}    # (student, course) -> section_id: one place per course

    def _fill(self, section_id):
        """Seat students from the front of the waitlist while seats are free."""
        sec = self.sections[section_id]
        while sec["waitlist"] and len(sec["enrolled"]) < sec["capacity"]:
            sec["enrolled"].add(sec["waitlist"].pop(0))

    def add_section(self, section_id, course, capacity):
        if section_id in self.sections:
            return False
        self.sections[section_id] = {"course": course, "capacity": capacity, "enrolled": set(), "waitlist": []}
        return True

    def enroll(self, student_id, section_id):
        sec = self.sections.get(section_id)
        if sec is None or (student_id, sec["course"]) in self.places:
            return None
        self.places[(student_id, sec["course"])] = section_id
        if len(sec["enrolled"]) < sec["capacity"]:
            sec["enrolled"].add(student_id)
            return "enrolled"
        sec["waitlist"].append(student_id)
        return "waitlisted"

    def drop(self, student_id, section_id):
        sec = self.sections.get(section_id)
        if sec is None or self.places.get((student_id, sec["course"])) != section_id:
            return False
        sec["enrolled"].discard(student_id)
        if student_id in sec["waitlist"]:
            sec["waitlist"].remove(student_id)
        del self.places[(student_id, sec["course"])]
        self._fill(section_id)
        return True

    def get_roster(self, section_id):
        sec = self.sections.get(section_id)
        return None if sec is None else sorted(sec["enrolled"])

    def get_waitlist(self, section_id):
        sec = self.sections.get(section_id)
        return None if sec is None else list(sec["waitlist"])

    def get_schedule(self, student_id):
        lines = []
        for sid in sorted(self.sections):
            sec = self.sections[sid]
            if student_id in sec["enrolled"]:
                lines.append(f"{sid}:enrolled")
            elif student_id in sec["waitlist"]:
                lines.append(f"{sid}:waitlist:{sec['waitlist'].index(student_id) + 1}")
        return lines

    def most_requested(self, n):
        rows = []
        for sid, sec in self.sections.items():
            demand = len(sec["enrolled"]) + len(sec["waitlist"])
            rows.append((-demand, -len(sec["waitlist"]), sid))
        return [f"{sid}({-demand})" for demand, _, sid in sorted(rows)[:n]]

    def set_capacity(self, section_id, capacity):
        sec = self.sections.get(section_id)
        if sec is None or capacity < len(sec["enrolled"]):
            return False
        sec["capacity"] = capacity
        self._fill(section_id)
        return True
