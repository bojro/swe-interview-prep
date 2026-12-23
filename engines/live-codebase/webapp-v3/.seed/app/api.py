from datetime import datetime

from flask import Blueprint, jsonify, request

from app.models import Attendee, Event, Ticket, Venue
from app.services.tickets import seats_remaining, tickets_sold

api = Blueprint("api", __name__)


def event_payload(event):
    data = event.to_dict()
    data["venue"] = event.venue.to_dict()
    data["sold"] = tickets_sold(event)
    data["remaining"] = seats_remaining(event)
    return data


@api.get("/events")
def list_events():
    query = Event.select(Event, Venue).join(Venue).order_by(Event.starts_at)
    if request.args.get("upcoming") == "1":
        query = query.where(Event.starts_at >= datetime.now())
    return jsonify([event_payload(e) for e in query])


@api.get("/events/<int:event_id>")
def get_event(event_id):
    event = Event.get_or_none(Event.id == event_id)
    if event is None:
        return jsonify({"error": "event not found"}), 404
    return jsonify(event_payload(event))


@api.get("/venues")
def list_venues():
    return jsonify([v.to_dict() for v in Venue.select().order_by(Venue.name)])


@api.post("/venues")
def create_venue():
    body = request.get_json(silent=True) or {}
    name = (body.get("name") or "").strip()
    city = (body.get("city") or "").strip()
    capacity = body.get("capacity")
    if not name or not city:
        return jsonify({"error": "name and city are required"}), 400
    if not isinstance(capacity, int) or capacity <= 0:
        return jsonify({"error": "capacity must be a positive integer"}), 400
    venue = Venue.create(name=name, city=city, capacity=capacity)
    return jsonify(venue.to_dict()), 201


@api.get("/attendees/<int:attendee_id>")
def get_attendee(attendee_id):
    attendee = Attendee.get_or_none(Attendee.id == attendee_id)
    if attendee is None:
        return jsonify({"error": "attendee not found"}), 404
    tickets = (
        Ticket.select(Ticket, Event)
        .join(Event)
        .where(Ticket.attendee == attendee)
        .order_by(Ticket.purchased_at)
    )
    data = attendee.to_dict()
    data["tickets"] = [
        dict(t.to_dict(), event_title=t.event.title) for t in tickets
    ]
    return jsonify(data)
