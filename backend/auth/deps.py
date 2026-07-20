from fastapi import Depends, HTTPException, Header
from sqlalchemy.orm import Session

from database import get_db
from models.user import User
from auth.jwt_handler import decode_token


def get_current_user(authorization: str = Header(None), db: Session = Depends(get_db)):

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")

    payload = decode_token(authorization.split(" ")[1])
    if payload is None:
        raise HTTPException(status_code=401, detail="Session expired, please sign in again")

    user = db.query(User).filter(User.id == payload.get("id")).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")

    return user
