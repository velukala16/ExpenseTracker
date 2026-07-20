from pydantic import BaseModel
from typing import Optional
import datetime as dt


class TransactionIn(BaseModel):
    type: str
    category: Optional[str] = None
    amount: float
    date: Optional[dt.date] = None
    payment_method: Optional[str] = None
    notes: Optional[str] = None


class TransactionOut(TransactionIn):
    id: int

    class Config:
        from_attributes = True
