from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.user import User
from models.budget import Budget
from schemas.budget import BudgetIn, BudgetOut
from auth.deps import get_current_user

router = APIRouter(prefix="/budgets", tags=["Budgets"])


@router.get("", response_model=List[BudgetOut])
def list_budgets(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Budget).filter(Budget.user_id == current_user.id).all()


@router.post("", response_model=BudgetOut)
def set_budget(
    data: BudgetIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    budget = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.month == data.month,
        Budget.category == data.category
    ).first()

    if budget:
        budget.amount = data.amount
    else:
        budget = Budget(user_id=current_user.id, **data.model_dump())
        db.add(budget)

    db.commit()
    db.refresh(budget)
    return budget
