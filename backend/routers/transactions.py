from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.user import User
from models.transaction import Transaction
from schemas.transaction import TransactionIn, TransactionOut
from auth.deps import get_current_user

router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.get("", response_model=List[TransactionOut])
def list_transactions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Transaction).filter(Transaction.user_id == current_user.id).all()


@router.post("", response_model=TransactionOut)
def create_transaction(
    data: TransactionIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    transaction = Transaction(user_id=current_user.id, **data.model_dump())
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    return transaction


@router.put("/{transaction_id}", response_model=TransactionOut)
def update_transaction(
    transaction_id: int,
    data: TransactionIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    transaction = _get_owned_transaction(transaction_id, current_user.id, db)
    for field, value in data.model_dump().items():
        setattr(transaction, field, value)

    db.commit()
    db.refresh(transaction)
    return transaction


@router.delete("/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    transaction = _get_owned_transaction(transaction_id, current_user.id, db)
    db.delete(transaction)
    db.commit()
    return {"message": "Transaction deleted"}


def _get_owned_transaction(transaction_id: int, user_id: int, db: Session):
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id, Transaction.user_id == user_id
    ).first()
    if transaction is None:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return transaction
