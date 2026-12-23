from app.models import Ticket


def tickets_sold(event):
    """Number of confirmed tickets for an event. Cancelled tickets free their seat."""
    return (
        Ticket.select()
        .where((Ticket.event == event) & (Ticket.status == Ticket.CONFIRMED))
        .count()
    )


def seats_remaining(event):
    return event.venue.capacity - tickets_sold(event)
