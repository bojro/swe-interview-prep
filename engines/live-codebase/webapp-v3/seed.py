"""Build app.db with sample data. Run with: .venv/bin/python seed.py"""

import os
import random
from datetime import date, datetime, timedelta

from app.db import create_tables, db, init_db
from app.models import Attendee, Event, Ticket, Venue

DB_PATH = "app.db"

# The event dates below were written relative to this day. seed() shifts them by the
# number of days between then and today, so the sample data always has the same mix of
# upcoming and past events no matter when the database is built.
REFERENCE_DAY = date(2026, 10, 12)

VENUES = [
    ("The Lantern Room", "Eastfield", 24),
    ("Harbor Hall", "Port Avery", 40),
    ("Mill Street Depot", "Calder", 12),
    ("Orchard Theatre", "Wrenfield", 50),
    ("Lakeview Cinema", "Northmere", 20),
]

EVENTS = [
    # title, venue index, start, price in cents, description
    ("Autumn Jazz Night", 0, datetime(2026, 10, 23, 20, 0), 2500,
     "Quartet set, doors at 7."),
    ("Intro to Sourdough", 2, datetime(2026, 10, 25, 14, 0), 4000,
     "Hands-on workshop. Starter included."),
    ("Boston Indie Showcase", 1, datetime(2026, 10, 30, 19, 30), 1800,
     "Four local bands, one night."),
    ("Halloween Double Feature", 3, datetime(2026, 10, 31, 21, 0), 1200,
     "Two classics back to back."),
    ("Film Society: Short Cuts", 4, datetime(2026, 11, 6, 19, 0), 800,
     "Student shorts followed by Q&A."),
    ("Chamber Music Sunday", 0, datetime(2026, 11, 15, 15, 0), 3000, ""),
    ("Winter Market Preview", 2, datetime(2026, 11, 21, 10, 0), 0,
     "Free entry, limited seating for the talks."),
    ("Standup Open Mic", 1, datetime(2026, 12, 4, 20, 30), 1000, ""),
    ("Holiday Sing-Along", 3, datetime(2026, 12, 18, 18, 0), 1500,
     "Lyrics on screen. Families welcome."),
    ("New Year Acoustic Session", 0, datetime(2027, 1, 9, 20, 0), 2200, ""),
    ("Summer Send-Off Party", 1, datetime(2026, 9, 12, 21, 0), 2000,
     "Already happened."),
    ("Back to School Trivia", 4, datetime(2026, 9, 3, 19, 0), 500,
     "Already happened."),
]

ATTENDEES = [
    ("Maya Chen", "maya.chen@example.com"),
    ("Luis Ortega", "luis.ortega@example.com"),
    ("Priya Natarajan", "priya.n@example.com"),
    ("Tom Whitaker", "tom.whitaker@example.com"),
    ("Hannah Kim", "hannah.kim@example.com"),
    ("Derek Osei", "derek.osei@example.com"),
    ("Sofia Rossi", "sofia.rossi@example.com"),
    ("Jamal Reed", "jamal.reed@example.com"),
    ("Elena Brandt", "elena.brandt@example.com"),
    ("Noah Feldman", "noah.feldman@example.com"),
    ("Ava Lindqvist", "ava.lindqvist@example.com"),
    ("Chris Delgado", "chris.delgado@example.com"),
    ("Grace Mwangi", "grace.mwangi@example.com"),
    ("Ben Takahashi", "ben.takahashi@example.com"),
    ("Isabel Moreau", "isabel.moreau@example.com"),
    ("Owen Patel", "owen.patel@example.com"),
    ("Zoe Carlisle", "zoe.carlisle@example.com"),
    ("Marcus Hale", "marcus.hale@example.com"),
    ("Leah Goldberg", "leah.goldberg@example.com"),
    ("Sam Okafor", "sam.okafor@example.com"),
    ("Nina Volkov", "nina.volkov@example.com"),
    ("Eli Bergstrom", "eli.bergstrom@example.com"),
    ("Rosa Alvarez", "rosa.alvarez@example.com"),
    ("Kai Nakamura", "kai.nakamura@example.com"),
]


def seed():
    rng = random.Random(7)
    shift = timedelta(days=(date.today() - REFERENCE_DAY).days)
    venues = [Venue.create(name=n, city=c, capacity=cap) for n, c, cap in VENUES]
    events = [
        Event.create(title=t, venue=venues[v], starts_at=s + shift, price_cents=p, description=d)
        for t, v, s, p, d in EVENTS
    ]
    attendees = [Attendee.create(name=n, email=e) for n, e in ATTENDEES]

    # Confirmed tickets per event, after cancellations: "Intro to Sourdough" is sold out,
    # "Autumn Jazz Night" has a few seats left, "Holiday Sing-Along" has sold nothing yet.
    sales = {
        "Autumn Jazz Night": 22,
        "Intro to Sourdough": 13,
        "Boston Indie Showcase": 15,
        "Halloween Double Feature": 18,
        "Film Society: Short Cuts": 7,
        "Chamber Music Sunday": 8,
        "Winter Market Preview": 4,
        "Standup Open Mic": 3,
        "Holiday Sing-Along": 0,
        "New Year Acoustic Session": 2,
        "Summer Send-Off Party": 30,
        "Back to School Trivia": 11,
    }
    for event in events:
        n = sales[event.title]
        buyers = rng.choices(attendees, k=n)
        for i, buyer in enumerate(buyers):
            purchased = event.starts_at - timedelta(days=rng.randint(3, 40), hours=rng.randint(0, 23))
            # A handful of cancellations so the counts are not trivially len(tickets).
            status = Ticket.CANCELLED if (i % 11 == 10) else Ticket.CONFIRMED
            Ticket.create(event=event, attendee=buyer, purchased_at=purchased, status=status)


if __name__ == "__main__":
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)
    init_db(DB_PATH)
    create_tables()
    with db:
        with db.atomic():
            seed()
        print(
            "seeded %d venues, %d events, %d attendees, %d tickets"
            % (Venue.select().count(), Event.select().count(),
               Attendee.select().count(), Ticket.select().count())
        )
