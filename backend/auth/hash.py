from passlib.context import CryptContext

pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str):
    return pwd.hash(password[:72])


def verify_password(password: str, hashed: str):
    return pwd.verify(password[:72], hashed)
