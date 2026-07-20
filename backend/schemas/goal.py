from pydantic import BaseModel
from typing import Optional


class GoalIn(BaseModel):
    name: str
    category: str
    target_amount: float


class GoalOut(GoalIn):
    id: int
    saved_amount: float
    completed: bool

    class Config:
        from_attributes = True


class GoalSavedUpdate(BaseModel):
    saved_amount: float
    completed: Optional[bool] = None
