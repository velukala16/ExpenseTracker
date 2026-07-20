from dotenv import load_dotenv
import os

load_dotenv()


class Settings:
    DATABASE_URL = os.getenv(
        "DATABASE_URL",
        "mysql+pymysql://root:YOUR_PASSWORD@localhost/ExpenseTracker"
    )


settings = Settings()
