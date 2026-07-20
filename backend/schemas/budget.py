from pydantic import BaseModel


class BudgetIn(BaseModel):
    month: str
    category: str
    amount: float


class BudgetOut(BudgetIn):
    id: int

    class Config:
        from_attributes = True
