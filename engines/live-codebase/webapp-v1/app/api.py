from flask import Blueprint, jsonify, request

from app.db import db
from app.models import Member, Tool
from app.services.lending import LendingError, checkout, current_loan, open_loans

api = Blueprint("api", __name__)


def tool_payload(tool):
    loan = current_loan(tool)
    data = tool.to_dict()
    data["available"] = loan is None
    data["due_on"] = loan.due_on.isoformat() if loan else None
    return data


def loan_payload(loan):
    data = loan.to_dict()
    data["tool"] = {"tag": loan.tool.tag, "name": loan.tool.name}
    data["member"] = {"name": loan.member.name, "email": loan.member.email}
    return data


@api.get("/tools")
def list_tools():
    tools = db.session.scalars(db.select(Tool).order_by(Tool.tag)).all()
    payload = [tool_payload(tool) for tool in tools]
    if request.args.get("available") == "1":
        payload = [item for item in payload if item["available"]]
    return jsonify(payload)


@api.get("/members/<int:member_id>")
def get_member(member_id):
    member = db.session.get(Member, member_id)
    if member is None:
        return jsonify({"error": "member not found"}), 404
    data = member.to_dict()
    data["open_loans"] = [loan_payload(loan) for loan in open_loans(member)]
    return jsonify(data)


@api.post("/loans")
def create_loan():
    body = request.get_json(silent=True) or {}
    tool_id = body.get("tool_id")
    member_id = body.get("member_id")
    if not isinstance(tool_id, int) or not isinstance(member_id, int):
        return jsonify({"error": "tool_id and member_id must be whole numbers"}), 400
    tool = db.session.get(Tool, tool_id)
    member = db.session.get(Member, member_id)
    if tool is None or member is None:
        return jsonify({"error": "tool or member not found"}), 404
    try:
        loan = checkout(tool, member)
    except LendingError as e:
        return jsonify({"error": str(e)}), 409
    return jsonify(loan_payload(loan)), 201
