from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine
from routers.auth import router as auth_router
from routers.profile import router as profile_router
from routers.transactions import router as transactions_router
from routers.budgets import router as budgets_router
from routers.goals import router as goals_router
from routers.categories import router as categories_router

import models.user, models.transaction, models.budget, models.goal, models.category  # noqa: F401

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Expense Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(profile_router)
app.include_router(transactions_router)
app.include_router(budgets_router)
app.include_router(goals_router)
app.include_router(categories_router)


@app.get("/")
def home():
    return {"message": "Backend Running"}
