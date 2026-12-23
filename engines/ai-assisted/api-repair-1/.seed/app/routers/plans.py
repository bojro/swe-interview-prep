from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Plan
from app.schemas import PlanIn, PlanOut

router = APIRouter(prefix="/plans", tags=["plans"])


@router.post("", status_code=201, response_model=PlanOut)
def create_plan(body: PlanIn, db: Session = Depends(get_db)):
    code = body.code.strip().lower()
    if db.scalar(select(Plan).where(Plan.code == code)) is not None:
        raise HTTPException(status_code=409, detail=f"plan {code!r} already exists")
    plan = Plan(code=code, name=body.name.strip(), price_cents=body.price_cents, active=body.active)
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return plan


@router.get("", response_model=list[PlanOut])
def list_plans(db: Session = Depends(get_db)):
    return db.scalars(select(Plan).order_by(Plan.id)).all()


@router.get("/{plan_id}", response_model=PlanOut)
def get_plan(plan_id: int, db: Session = Depends(get_db)):
    plan = db.get(Plan, plan_id)
    if plan is None:
        raise HTTPException(status_code=404, detail="plan not found")
    return plan
