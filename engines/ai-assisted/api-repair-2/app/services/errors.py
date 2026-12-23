class NotFound(Exception):
    """Raised when a referenced record does not exist. Mapped to 404."""


class Conflict(Exception):
    """Raised when the request is valid but the current state forbids it. Mapped to 409."""


class DuplicateCode(Conflict):
    pass


class InsufficientStock(Conflict):
    pass


class ReservationClosed(Conflict):
    pass


class InvalidTransition(Conflict):
    pass


class UnknownEvent(Exception):
    """Raised for a carrier event name we do not recognise. Mapped to 422."""
