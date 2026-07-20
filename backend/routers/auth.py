from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from database import get_db
from models.user import User
from schemas.user import Register, Login, UserOut
from auth.hash import hash_password, verify_password
from auth.jwt_handler import create_token
from auth.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register")
def register(user: Register, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(User.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="This email is already registered")

    new_user = User(
        full_name=user.full_name,
        email=user.email,
        password=hash_password(user.password)
    )
    db.add(new_user)
    db.commit()

    return {"message": "Registration successful"}


@router.post("/login")
def login(user: Login, db: Session = Depends(get_db)):

    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user is None or not verify_password(user.password, db_user.password):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")

    db_user.last_login_at = datetime.utcnow()
    db.commit()

    token = create_token({"id": db_user.id, "email": db_user.email}, remember_me=user.remember_me)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": UserOut.model_validate(db_user)
    }


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
