"""The lending rules. Routes call these functions; they never build a Loan themselves."""

from datetime import date, timedelta

from app.db import db
from app.models import Loan

MAX_OPEN_LOANS = 3


class LendingError(Exception):
    """A loan or return the rules do not allow. The message is written for the user."""


def current_loan(tool):
    """The open loan for a tool, or None when the tool is on the shelf."""
    return db.session.scalars(
        db.select(Loan).where(Loan.tool_id == tool.id, Loan.returned_on.is_(None))
    ).first()


def open_loans(member):
    """Loans the member has not brought back yet, soonest due first."""
    return db.session.scalars(
        db.select(Loan)
        .where(Loan.member_id == member.id, Loan.returned_on.is_(None))
        .order_by(Loan.due_on)
    ).all()


def checkout(tool, member):
    """Lend a tool to a member. Returns the new Loan, or raises LendingError."""
    if current_loan(tool) is not None:
        raise LendingError("%s is already out on loan" % tool.name)
    if len(open_loans(member)) >= MAX_OPEN_LOANS:
        raise LendingError("%s already has %d tools out" % (member.name, MAX_OPEN_LOANS))
    today = date.today()
    loan = Loan(
        tool=tool,
        member=member,
        borrowed_on=today,
        due_on=today + timedelta(days=tool.loan_days),
    )
    db.session.add(loan)
    db.session.commit()
    return loan


def check_in(loan):
    """Mark a loan as returned today. Raises LendingError if it already was."""
    if loan.returned_on is not None:
        raise LendingError("%s was already returned" % loan.tool.name)
    loan.returned_on = date.today()
    db.session.commit()
    return loan
