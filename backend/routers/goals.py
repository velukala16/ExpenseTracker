from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.user import User
from models.goal import Goal
from schemas.goal import GoalIn, GoalOut, GoalSavedUpdate
from auth.deps import get_current_user

router = APIRouter(prefix="/goals", tags=["Goals"])


@router.get("", response_model=List[GoalOut])
def list_goals(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Goal).filter(Goal.user_id == current_user.id).all()


@router.post("", response_model=GoalOut)
def create_goal(
    data: GoalIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    goal = Goal(user_id=current_user.id, **data.model_dump())
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return goal


@router.put("/{goal_id}", response_model=GoalOut)
def update_goal(
    goal_id: int,
    data: GoalIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    goal = _get_owned_goal(goal_id, current_user.id, db)
    for field, value in data.model_dump().items():
        setattr(goal, field, value)

    db.commit()
    db.refresh(goal)
    return goal


@router.patch("/{goal_id}/progress", response_model=GoalOut)
def update_goal_progress(
    goal_id: int,
    data: GoalSavedUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    goal = _get_owned_goal(goal_id, current_user.id, db)
    goal.saved_amount = data.saved_amount
    goal.completed = data.completed if data.completed is not None else goal.saved_amount >= float(goal.target_amount)

    db.commit()
    db.refresh(goal)
    return goal


@router.delete("/{goal_id}")
def delete_goal(
    goal_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    goal = _get_owned_goal(goal_id, current_user.id, db)
    db.delete(goal)
    db.commit()
    return {"message": "Goal deleted"}


def _get_owned_goal(goal_id: int, user_id: int, db: Session):
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == user_id).first()
    if goal is None:
        raise HTTPException(status_code=404, detail="Goal not found")
    return goal
