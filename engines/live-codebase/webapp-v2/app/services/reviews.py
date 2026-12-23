from ..models import Review
from . import ServiceError


class InvalidReview(ServiceError):
    status = 400


def add_review(book, reviewer, rating, body=""):
    reviewer = (reviewer or "").strip()
    if not reviewer:
        raise InvalidReview("reviewer name is required")
    if not isinstance(rating, int) or not 1 <= rating <= 5:
        raise InvalidReview("rating must be a whole number from 1 to 5")
    return Review(book=book, reviewer=reviewer, rating=rating, body=(body or "").strip())
