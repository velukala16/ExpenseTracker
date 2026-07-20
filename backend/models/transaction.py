from sqlalchemy import Column, Integer, String, Text, Numeric, Date, DateTime, ForeignKey
from sqlalchemy.sql import func

from database import Base


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    type = Column(String(20), nullable=False)
    category = Column(String(100))
    amount = Column(Numeric(12, 2), nullable=False)
    date = Column(Date)
    payment_method = Column(String(50))
    notes = Column(Text)
    created_at = Column(DateTime, server_default=func.now())
