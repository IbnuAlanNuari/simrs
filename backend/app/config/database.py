import os
from pathlib import Path
from urllib.parse import urlparse

import pyodbc
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

# Muat .env dari folder backend walau uvicorn dijalankan dari cwd lain (mis. root monorepo)
_backend_dir = Path(__file__).resolve().parents[2]
load_dotenv(_backend_dir / ".env")
load_dotenv()

SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")
if not SQLALCHEMY_DATABASE_URL:
    raise RuntimeError("DATABASE_URL is not set")


def _get_bool_env(name: str, default: str) -> bool:
    value = os.getenv(name, default).strip().lower()
    return value in {"1", "true", "yes", "on"}


def _connection_timeout() -> int:
    raw_value = os.getenv("DATABASE_CONNECTION_TIMEOUT", "30").strip()
    try:
        return max(1, int(raw_value))
    except ValueError:
        return 30


def _parse_database_url(raw_url: str) -> dict:
    parsed = urlparse(raw_url)
    userinfo, server = parsed.netloc.rsplit("@", 1)
    username, password = userinfo.split(":", 1)
    return {
        "server": server,
        "database": parsed.path.lstrip("/"),
        "username": username,
        "password": password,
        "driver": os.getenv("DATABASE_DRIVER", "ODBC Driver 17 for SQL Server"),
    }


def _build_candidate_strings(parsed: dict) -> list[tuple[str, str]]:
    server = parsed["server"]
    database = parsed["database"]
    username = parsed["username"]
    password = parsed["password"]
    driver = parsed["driver"]
    timeout = _connection_timeout()

    candidates: list[tuple[str, str]] = []

    sql_auth_parts = [
        f"DRIVER={{{driver}}}",
        f"SERVER={server}",
        f"DATABASE={database}",
        f"UID={username}",
        f"PWD={password}",
    ]

    if _get_bool_env("DATABASE_INCLUDE_TLS_FLAGS", "true"):
        sql_auth_parts.append(f"Encrypt={'yes' if _get_bool_env('DATABASE_ENCRYPT', 'false') else 'no'}")
        sql_auth_parts.append(
            f"TrustServerCertificate={'yes' if _get_bool_env('DATABASE_TRUST_SERVER_CERTIFICATE', 'true') else 'no'}"
        )

    candidates.append(("sql_auth", ";".join(sql_auth_parts) + ";"))
    candidates.append(("sql_auth_minimal", ";".join(sql_auth_parts[:5]) + ";"))

    if _get_bool_env("DATABASE_TRUSTED_CONNECTION", "false"):
        trusted_parts = [
            f"DRIVER={{{driver}}}",
            f"SERVER={server}",
            f"DATABASE={database}",
            "Trusted_Connection=yes",
        ]
        if _get_bool_env("DATABASE_INCLUDE_TLS_FLAGS", "true"):
            trusted_parts.append(f"Encrypt={'yes' if _get_bool_env('DATABASE_ENCRYPT', 'false') else 'no'}")
            trusted_parts.append(
                f"TrustServerCertificate={'yes' if _get_bool_env('DATABASE_TRUST_SERVER_CERTIFICATE', 'true') else 'no'}"
            )
        candidates.append(("trusted_connection", ";".join(trusted_parts) + ";"))

    return [(label, conn_str, timeout) for label, conn_str in candidates]


def _create_connection():
    parsed = _parse_database_url(SQLALCHEMY_DATABASE_URL)
    attempts = []
    last_error = None
    for label, conn_str, timeout in _build_candidate_strings(parsed):
        attempts.append(label)
        try:
            return pyodbc.connect(conn_str, timeout=timeout)
        except Exception as exc:
            last_error = exc

    raise RuntimeError(
        f"Unable to connect to SQL Server using attempts: {', '.join(attempts)}. Last error: {last_error}"
    )


engine = create_engine("mssql+pyodbc://", creator=_create_connection, pool_pre_ping=True)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
