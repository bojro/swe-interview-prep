from datetime import datetime

from peewee import (
    CharField,
    DateTimeField,
    ForeignKeyField,
    IntegerField,
    Model,
    TextField,
)

from app.db import db


class BaseModel(Model):
    class Meta:
        database = db


class Venue(BaseModel):
    name = CharField()
    city = CharField()
    capacity = IntegerField()

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "city": self.city,
            "capacity": self.capacity,
        }


class Event(BaseModel):
    title = CharField()
    description = TextField(default="")
    venue = ForeignKeyField(Venue, backref="events")
    starts_at = DateTimeField()
    price_cents = IntegerField(default=0)

    @property
    def price_display(self):
        return "${:,.2f}".format(self.price_cents / 100)

    @property
    def is_upcoming(self):
        return self.starts_at >= datetime.now()

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "venue_id": self.venue_id,
            "starts_at": self.starts_at.isoformat(),
            "price_cents": self.price_cents,
        }


class Attendee(BaseModel):
    name = CharField()
    email = CharField(unique=True)

    def to_dict(self):
        return {"id": self.id, "name": self.name, "email": self.email}


class Ticket(BaseModel):
    CONFIRMED = "confirmed"
    CANCELLED = "cancelled"

    event = ForeignKeyField(Event, backref="tickets")
    attendee = ForeignKeyField(Attendee, backref="tickets")
    status = CharField(default=CONFIRMED)
    purchased_at = DateTimeField(default=datetime.now)

    def to_dict(self):
        return {
            "id": self.id,
            "event_id": self.event_id,
            "attendee_id": self.attendee_id,
            "status": self.status,
            "purchased_at": self.purchased_at.isoformat(),
        }


ALL = [Venue, Event, Attendee, Ticket]
