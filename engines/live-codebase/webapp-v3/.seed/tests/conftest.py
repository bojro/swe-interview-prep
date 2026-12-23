from datetime import datetime, timedelta

import pytest

from app import create_app
from app.db import create_tables, db
from app.models import Attendee, Event, Ticket, Venue


@pytest.fixture
def app(tmp_path):
    app = create_app({"TESTING": True, "DATABASE": str(tmp_path / "test.db")})
    create_tables()
    yield app
    if not db.is_closed():
        db.close()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def venue(app):
    with db:
        return Venue.create(name="Town Hall", city="Concord, MA", capacity=5)


@pytest.fixture
def event(venue):
    with db:
        return Event.create(
            title="Spring Recital",
            venue=venue,
            starts_at=datetime.now() + timedelta(days=10),
            price_cents=1500,
        )


@pytest.fixture
def past_event(venue):
    with db:
        return Event.create(
            title="Last Year Gala",
            venue=venue,
            starts_at=datetime.now() - timedelta(days=30),
            price_cents=5000,
        )


def buy(event, name, email, status=Ticket.CONFIRMED):
    """Create one ticket for a (possibly new) attendee. Test helper, not app code."""
    with db:
        attendee = Attendee.get_or_none(Attendee.email == email)
        if attendee is None:
            attendee = Attendee.create(name=name, email=email)
        return Ticket.create(event=event, attendee=attendee, status=status)
