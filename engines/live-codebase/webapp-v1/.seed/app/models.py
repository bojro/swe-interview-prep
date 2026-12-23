from datetime import date
from typing import Optional

from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import db


class Member(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(80))
    email: Mapped[str] = mapped_column(String(120), unique=True)

    loans: Mapped[list["Loan"]] = relationship(back_populates="member")

    def to_dict(self):
        return {"id": self.id, "name": self.name, "email": self.email}


class Tool(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    tag: Mapped[str] = mapped_column(String(12), unique=True)  # the label stuck on the tool
    name: Mapped[str] = mapped_column(String(80))
    category: Mapped[str] = mapped_column(String(20))
    loan_days: Mapped[int] = mapped_column(default=7)

    loans: Mapped[list["Loan"]] = relationship(
        back_populates="tool", order_by="Loan.borrowed_on.desc()"
    )

    def to_dict(self):
        return {
            "id": self.id,
            "tag": self.tag,
            "name": self.name,
            "category": self.category,
            "loan_days": self.loan_days,
        }


class Loan(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    tool_id: Mapped[int] = mapped_column(ForeignKey("tool.id"))
    member_id: Mapped[int] = mapped_column(ForeignKey("member.id"))
    borrowed_on: Mapped[date]
    due_on: Mapped[date]
    returned_on: Mapped[Optional[date]]  # empty while the tool is still out

    tool: Mapped["Tool"] = relationship(back_populates="loans")
    member: Mapped["Member"] = relationship(back_populates="loans")

    @property
    def is_overdue(self):
        return self.returned_on is None and self.due_on < date.today()

    def to_dict(self):
        return {
            "id": self.id,
            "tool_id": self.tool_id,
            "member_id": self.member_id,
            "borrowed_on": self.borrowed_on.isoformat(),
            "due_on": self.due_on.isoformat(),
            "returned_on": self.returned_on.isoformat() if self.returned_on else None,
        }
