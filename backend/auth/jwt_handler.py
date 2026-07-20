from jose import jwt, JWTError
from datetime import datetime, timedelta

SECRET_KEY = "ExpenseTrackerSecret"
ALGORITHM = "HS256"

# Normal session: 60 minutes. "Remember me" session: 30 days.
EXPIRE_MINUTES = 60
REMEMBER_ME_MINUTES = 60 * 24 * 30


def create_token(data: dict, remember_me: bool = False):
    payload = data.copy()
    minutes = REMEMBER_ME_MINUTES if remember_me else EXPIRE_MINUTES
    expire = datetime.utcnow() + timedelta(minutes=minutes)
    payload.update({"exp": expire})
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        return None
