"""Build app.db with sample data. Run with: .venv/bin/python seed.py

This empties and refills the tables inside the existing file instead of deleting it, so it
is safe to run while the server is up. Every date is written as "days before today", so
the same loans are overdue whenever the database is built.
"""

from datetime import date, timedelta

from sqlalchemy import MetaData

from app import create_app
from app.db import db
from app.models import Loan, Member, Tool

MEMBERS = [
    # name, email
    ("Ines Varga", "ines.varga@example.com"),
    ("Tobias Okonjo", "tobias.okonjo@example.com"),
    ("Marta Lindahl", "marta.lindahl@example.com"),
    ("Deshawn Pruitt", "deshawn.pruitt@example.com"),
    ("Yuki Amano", "yuki.amano@example.com"),
    ("Colm Brannigan", "colm.brannigan@example.com"),
    ("Anneke Visser", "anneke.visser@example.com"),
    ("Rafael Quintero", "rafael.quintero@example.com"),
]

TOOLS = [
    # tag, name, category, loan_days
    ("HD-01", "Socket set", "hand", 14),
    ("HD-02", "Clamps, set of four", "hand", 14),
    ("HD-03", "Hand plane", "hand", 14),
    ("HD-04", "Pry bar", "hand", 14),
    ("PW-01", "Cordless drill", "power", 7),
    ("PW-02", "Jigsaw", "power", 7),
    ("PW-03", "Orbital sander", "power", 7),
    ("PW-04", "Tile cutter", "power", 3),
    ("GD-01", "Hedge trimmer", "garden", 7),
    ("GD-02", "Loppers", "garden", 14),
    ("GD-03", "Wheelbarrow", "garden", 7),
    ("GD-04", "Post-hole digger", "garden", 3),
    ("MS-01", "Laser measure", "measuring", 7),
    ("MS-02", "Stud finder", "measuring", 7),
]

LOANS = [
    # tool tag, member (position in MEMBERS), borrowed N days ago, returned N days ago
    # (None = still out). The due date is worked out from the tool's loan_days.
    ("PW-01", 2, 40, 35),
    ("PW-01", 5, 30, 24),
    ("PW-01", 3, 21, 15),
    ("PW-02", 4, 28, 22),
    ("PW-02", 0, 14, 9),
    ("PW-03", 6, 33, 27),
    ("PW-03", 1, 12, 6),
    ("PW-04", 5, 25, 19),  # brought back three days late
    ("HD-01", 7, 45, 33),
    ("HD-02", 3, 18, 8),
    ("GD-01", 6, 20, 15),
    ("GD-02", 4, 50, 38),
    ("GD-02", 7, 16, 4),
    ("GD-03", 2, 19, 13),
    ("MS-01", 0, 26, 21),
    ("MS-02", 1, 11, 10),
    # Out right now. Three of these are overdue, one is due today, and Marta is at the
    # limit of three tools.
    ("PW-04", 1, 9, None),
    ("PW-01", 0, 10, None),
    ("HD-03", 3, 16, None),
    ("MS-01", 2, 7, None),
    ("HD-01", 2, 5, None),
    ("GD-01", 2, 1, None),
    ("GD-04", 0, 2, None),
    ("GD-03", 4, 3, None),
]


def rebuild_tables():
    """Drop every table in the file, including ones no model describes any more, then
    create the tables the current models describe."""
    existing = MetaData()
    existing.reflect(bind=db.engine)
    existing.drop_all(bind=db.engine)
    db.create_all()


def seed():
    today = date.today()
    members = [Member(name=name, email=email) for name, email in MEMBERS]
    tools = {
        tag: Tool(tag=tag, name=name, category=category, loan_days=loan_days)
        for tag, name, category, loan_days in TOOLS
    }
    db.session.add_all(members)
    db.session.add_all(tools.values())
    for tag, who, borrowed, returned in LOANS:
        tool = tools[tag]
        borrowed_on = today - timedelta(days=borrowed)
        db.session.add(
            Loan(
                tool=tool,
                member=members[who],
                borrowed_on=borrowed_on,
                due_on=borrowed_on + timedelta(days=tool.loan_days),
                returned_on=None if returned is None else today - timedelta(days=returned),
            )
        )
    db.session.commit()


if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        rebuild_tables()
        seed()
        print(
            "seeded %d members, %d tools, %d loans"
            % (
                db.session.scalar(db.select(db.func.count()).select_from(Member)),
                db.session.scalar(db.select(db.func.count()).select_from(Tool)),
                db.session.scalar(db.select(db.func.count()).select_from(Loan)),
            )
        )
