from datetime import date, timedelta

import pytest

from app import create_app
from app.db import db
from app.models import Loan, Member, Tool


@pytest.fixture
def app(tmp_path):
    app = create_app(
        {
            "TESTING": True,
            "SQLALCHEMY_DATABASE_URI": "sqlite:///" + (tmp_path / "test.db").as_posix(),
        }
    )

    @app.teardown_request
    def discard_uncommitted_work(exc):
        # The real server throws away anything a request did not commit. Do the same
        # here, so that a forgotten commit fails a test instead of only failing in the browser.
        db.session.rollback()

    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def member(app):
    return add_member("Ines Varga")


@pytest.fixture
def drill(app):
    return add_tool("PW-01", "Cordless drill", "power", loan_days=7)


@pytest.fixture
def plane(app):
    return add_tool("HD-03", "Hand plane", "hand", loan_days=14)


def add_member(name):
    """Create one member. Test helper, not app code."""
    email = name.lower().replace(" ", ".") + "@example.com"
    member = Member(name=name, email=email)
    db.session.add(member)
    db.session.commit()
    return member


def add_tool(tag, name, category="hand", loan_days=7):
    """Create one tool. Test helper, not app code."""
    tool = Tool(tag=tag, name=name, category=category, loan_days=loan_days)
    db.session.add(tool)
    db.session.commit()
    return tool


def lend(tool, member, days_ago=0, returned_days_ago=None):
    """Write a loan row directly, dated in the past, skipping the lending rules.

    days_ago is when the tool was borrowed; the due date follows from tool.loan_days.
    Leave returned_days_ago as None for a loan that is still out. Test helper, not app code.
    """
    today = date.today()
    borrowed_on = today - timedelta(days=days_ago)
    loan = Loan(
        tool=tool,
        member=member,
        borrowed_on=borrowed_on,
        due_on=borrowed_on + timedelta(days=tool.loan_days),
        returned_on=None if returned_days_ago is None else today - timedelta(days=returned_days_ago),
    )
    db.session.add(loan)
    db.session.commit()
    return loan
