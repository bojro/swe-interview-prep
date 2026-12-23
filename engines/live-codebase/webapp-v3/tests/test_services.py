from app.services.tickets import seats_remaining, tickets_sold
from conftest import buy


def test_tickets_sold_counts_only_confirmed(event):
    buy(event, "A", "a@example.com")
    buy(event, "B", "b@example.com")
    buy(event, "C", "c@example.com", status="cancelled")
    assert tickets_sold(event) == 2


def test_seats_remaining_uses_venue_capacity(event):
    assert seats_remaining(event) == 5
    buy(event, "A", "a@example.com")
    assert seats_remaining(event) == 4
