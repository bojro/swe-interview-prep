from flask import Blueprint, flash, redirect, render_template, request, url_for

from app.db import db
from app.models import Loan, Member, Tool
from app.services.lending import LendingError, check_in, checkout, current_loan, open_loans

views = Blueprint("views", __name__)


def format_day(value):
    """Jinja filter: a date as '5 Mar 2026'."""
    return "%d %s" % (value.day, value.strftime("%b %Y"))


@views.get("/")
def tool_list():
    tools = db.session.scalars(db.select(Tool).order_by(Tool.category, Tool.name)).all()
    rows = [(tool, current_loan(tool)) for tool in tools]
    return render_template("tools/index.html", rows=rows)


@views.get("/tools/<int:tool_id>")
def tool_detail(tool_id):
    tool = db.get_or_404(Tool, tool_id)
    members = db.session.scalars(db.select(Member).order_by(Member.name)).all()
    return render_template(
        "tools/detail.html", tool=tool, loan=current_loan(tool), members=members
    )


@views.post("/tools/<int:tool_id>/borrow")
def borrow_tool(tool_id):
    tool = db.get_or_404(Tool, tool_id)
    member_id = request.form.get("member_id", type=int)
    member = db.session.get(Member, member_id) if member_id else None
    if member is None:
        flash("Choose a member first.", "error")
    else:
        try:
            loan = checkout(tool, member)
            flash("Lent to %s. Due back %s." % (member.name, format_day(loan.due_on)))
        except LendingError as e:
            flash(str(e), "error")
    return redirect(url_for("views.tool_detail", tool_id=tool.id))


@views.post("/loans/<int:loan_id>/return")
def return_loan(loan_id):
    loan = db.get_or_404(Loan, loan_id)
    try:
        check_in(loan)
        flash("%s is back on the shelf." % loan.tool.name)
    except LendingError as e:
        flash(str(e), "error")
    return redirect(url_for("views.tool_detail", tool_id=loan.tool_id))


@views.get("/members")
def member_list():
    members = db.session.scalars(db.select(Member).order_by(Member.name)).all()
    rows = [(member, len(open_loans(member))) for member in members]
    return render_template("members/index.html", rows=rows)
