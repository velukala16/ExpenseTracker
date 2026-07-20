from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func

from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100))
    email = Column(String(150), unique=True)
    password = Column(String(255))
    phone = Column(String(30))
    location = Column(String(150))
    occupation = Column(String(150))
    bio = Column(Text)
    provider = Column(String(50), default="Local Account")
    created_at = Column(DateTime, server_default=func.now())
    last_login_at = Column(DateTime)
