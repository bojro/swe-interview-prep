from typing import Optional


class Registrar:
    """Registration desk for course sections.

    A section belongs to one course and has a fixed number of seats.
    Students take a seat if one is free, otherwise they queue on the
    section's waitlist. A student may hold one place per course.
    """

    def __init__(self):
        pass

    def add_section(self, section_id: str, course: str, capacity: int) -> bool:
        """Create a section. Returns False if the id is already in use."""
        pass

    def enroll(self, student_id: str, section_id: str) -> Optional[str]:
        """Give the student a seat ("enrolled") or a waitlist spot ("waitlisted").

        Returns None if the section is unknown or the student already
        holds a place in this course.
        """
        pass

    def drop(self, student_id: str, section_id: str) -> bool:
        """Remove the student's seat or waitlist spot. Returns False if there is none."""
        pass

    def get_roster(self, section_id: str) -> Optional[list]:
        """Return seated student ids, sorted alphabetically. None if unknown."""
        pass

    def get_waitlist(self, section_id: str) -> Optional[list]:
        """Return waitlisted student ids, front of the queue first. None if unknown."""
        pass
