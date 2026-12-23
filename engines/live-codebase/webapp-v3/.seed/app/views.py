from datetime import datetime

from flask import Blueprint, abort, render_template

from app.models import Event, Venue
from app.services.tickets import seats_remaining, tickets_sold

views = Blueprint("views", __name__)


@views.app_template_filter("when")
def when(value, fmt):
    """Format a datetime for a page, e.g. {{ event.starts_at|when("%b %-d, %Y") }}.

    This is strftime plus two codes with no leading zero: %-d (day of the month) and %-I
    (hour on a 12-hour clock). strftime itself only understands those two on macOS and
    Linux, so they are filled in here and the pages render the same on Windows.
    """
    fmt = fmt.replace("%-d", str(value.day)).replace("%-I", str(value.hour % 12 or 12))
    return value.strftime(fmt)


@views.get("/")
def index():
    now = datetime.now()
    events = Event.select(Event, Venue).join(Venue).order_by(Event.starts_at)
    upcoming = [e for e in events if e.starts_at >= now]
    past = [e for e in events if e.starts_at < now]
    return render_template("events/index.html", upcoming=upcoming, past=past)


@views.get("/events/<int:event_id>")
def event_detail(event_id):
    event = Event.get_or_none(Event.id == event_id)
    if event is None:
        abort(404)
    return render_template(
        "events/detail.html",
        event=event,
        sold=tickets_sold(event),
        remaining=seats_remaining(event),
    )


@views.get("/venues")
def venue_list():
    venues = Venue.select().order_by(Venue.name)
    return render_template("venues/index.html", venues=venues)


@views.get("/venues/<int:venue_id>")
def venue_detail(venue_id):
    venue = Venue.get_or_none(Venue.id == venue_id)
    if venue is None:
        abort(404)
    events = venue.events.order_by(Event.starts_at)
    return render_template("venues/detail.html", venue=venue, events=events)
