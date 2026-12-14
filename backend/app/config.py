import os
from datetime import timedelta
from urllib.parse import quote_plus

from dotenv import load_dotenv


load_dotenv()


class Config:
    SECRET_KEY = os.getenv(
        "SECRET_KEY",
        "tcci-development-secret-key-change-this",
    )

    MYSQL_HOST = os.getenv(
        "MYSQL_HOST",
        "localhost",
    )

    MYSQL_PORT = os.getenv(
        "MYSQL_PORT",
        "3306",
    )

    MYSQL_DATABASE = os.getenv(
        "MYSQL_DATABASE",
        "tcci_financial_suite",
    )

    MYSQL_USER = os.getenv(
        "MYSQL_USER",
        "root",
    )

    MYSQL_PASSWORD = os.getenv(
        "MYSQL_PASSWORD",
        "",
    )

    ENCODED_MYSQL_PASSWORD = quote_plus(
        MYSQL_PASSWORD
    )

    SQLALCHEMY_DATABASE_URI = (
        f"mysql+pymysql://"
        f"{MYSQL_USER}:"
        f"{ENCODED_MYSQL_PASSWORD}"
        f"@{MYSQL_HOST}:"
        f"{MYSQL_PORT}/"
        f"{MYSQL_DATABASE}"
    )

    SQLALCHEMY_TRACK_MODIFICATIONS = False

    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
        "pool_recycle": 280,
    }

    JSON_SORT_KEYS = False

    FRONTEND_URL = os.getenv(
        "FRONTEND_URL",
        "http://localhost:5173",
    )

    JWT_ACCESS_TOKEN_EXPIRES = timedelta(
        hours=8
    )

    # =====================================================
    # SECURITY
    # =====================================================

    MAX_CONTENT_LENGTH = (
        10 * 1024 * 1024
    )

    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = "Lax"

    # Production mein HTTPS ke saath True karein.
    SESSION_COOKIE_SECURE = os.getenv(
        "SESSION_COOKIE_SECURE",
        "False",
    ).lower() == "true"