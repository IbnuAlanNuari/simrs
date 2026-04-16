from fastapi import APIRouter, Depends
from sqlalchemy.exc import OperationalError, SQLAlchemyError
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.config.database import get_db

router = APIRouter(prefix="/api/health", tags=["Health"])


@router.get("/db")
def database_healthcheck(db: Session = Depends(get_db)):
    """Read-only database connectivity check."""
    try:
        result = db.execute(text("SELECT 1 AS ok")).scalar()
        database_name = db.execute(text("SELECT DB_NAME()")).scalar()
    except OperationalError as exc:
        return {
            "status": "error",
            "detail": "Database tidak dapat diakses.",
            "error": str(exc.orig) if getattr(exc, "orig", None) else str(exc),
        }
    except SQLAlchemyError as exc:
        return {
            "status": "error",
            "detail": "Terjadi kesalahan saat menjalankan query healthcheck.",
            "error": str(exc),
        }
    except Exception as exc:
        return {
            "status": "error",
            "detail": "Database tidak tersedia dari backend.",
            "error": str(exc),
        }

    return {
        "status": "ok" if result == 1 else "unknown",
        "database": database_name,
        "result": result,
    }
