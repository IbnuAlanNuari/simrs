import os
import logging

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse
from sqlalchemy import func
from sqlalchemy.exc import OperationalError, ProgrammingError, SQLAlchemyError
from sqlalchemy.orm import Session
from app.config.database import get_db
from app.models.user_log import UserLog
from app.schemas.auth import LoginRequest
from app.services.audit_service import record_audit

router = APIRouter(prefix="/api/auth", tags=["Authentication"])
logger = logging.getLogger(__name__)

INACTIVE_STATUS_VALUES = {
    "0",
    "N",
    "NO",
    "FALSE",
    "DISABLED",
    "INACTIVE",
    "NONAKTIF",
    "NON-AKTIF",
    "BLOCKED",
}


def _is_account_disabled(user: UserLog) -> bool:
    """Treat clearly inactive flags as disabled, but avoid overblocking unknown codes."""
    status_fields = [user.status, user.stsadjust]
    for field in status_fields:
        if field is None:
            continue
        normalized = str(field).strip().upper()
        if normalized in INACTIVE_STATUS_VALUES:
            return True
    return False


def _is_fallback_login_enabled() -> bool:
    return os.getenv("AUTH_FALLBACK_ENABLED", "true").strip().lower() in {"1", "true", "yes", "on"}


def _build_fallback_user() -> dict:
    return {
        "username": (os.getenv("AUTH_FALLBACK_USERNAME", "admin") or "").strip(),
        "fullname": (os.getenv("AUTH_FALLBACK_FULLNAME", "Admin Offline") or "").strip() or "Admin Offline",
        "nik": (os.getenv("AUTH_FALLBACK_NIK", "OFFLINE") or "").strip() or "OFFLINE",
    }


def _fallback_password() -> str:
    return (os.getenv("AUTH_FALLBACK_PASSWORD", "admin123") or "").strip()


@router.post("/login")
def login(request: LoginRequest, http_request: Request, db: Session = Depends(get_db)):
    client_ip = http_request.client.host if http_request.client else "127.0.0.1"

    def safe_record_audit(action: str, status: str, detail: str = None, fullname: str = None):
        try:
            record_audit(
                db=db,
                action=action,
                username=request.username,
                fullname=fullname or request.username or "Unknown",
                role="User",
                module="Auth",
                resource="Login",
                status=status,
                ip_address=client_ip,
                detail=detail
            )
        except Exception as exc:
            logger.warning("Gagal mencatat audit log login untuk user %s: %s", request.username, exc)

    # Fallback dipakai dulu bila kredensial cocok, agar dev/local tetap bisa masuk
    # meskipun USERLOG punya baris admin dengan password lain (DB tetap dipakai untuk user lain).
    if _is_fallback_login_enabled():
        fallback_user = _build_fallback_user()
        if request.username == fallback_user["username"] and request.password == _fallback_password():
            safe_record_audit(action="LOGIN", status="SUCCESS", detail="Fallback login", fullname=fallback_user["fullname"])
            return {
                "status": "success",
                "message": "Login berhasil (akun fallback lokal).",
                "user": fallback_user,
            }

    try:
        # Search for user in USERLOG
        # USERLOG memakai CHAR: bandingkan dengan RTRIM agar cocok dengan input pengguna
        user = (
            db.query(UserLog)
            .filter(func.rtrim(UserLog.uslognm) == request.username)
            .first()
        )
    except OperationalError as exc:
        return JSONResponse(
            status_code=503,
            content={
                "status": "error",
                "message": "Database tidak dapat diakses. Cek koneksi SQL Server dan konfigurasi driver.",
                "detail": str(exc),
            },
        )
    except ProgrammingError as exc:
        return JSONResponse(
            status_code=503,
            content={
                "status": "error",
                "message": "Query ke tabel USERLOG gagal. Periksa nama tabel/kolom di SQL Server.",
                "detail": str(exc.orig) if getattr(exc, "orig", None) else str(exc),
            },
        )
    except SQLAlchemyError as exc:
        return JSONResponse(
            status_code=503,
            content={
                "status": "error",
                "message": "Database bermasalah saat login. Cek koneksi SQL Server dan driver ODBC.",
                "detail": str(exc),
            },
        )
    except Exception as exc:
        if _is_fallback_login_enabled():
            fallback_user = _build_fallback_user()
            if request.username == fallback_user["username"] and request.password == _fallback_password():
                safe_record_audit(action="LOGIN", status="SUCCESS", detail="Fallback login (database unavailable)", fullname=fallback_user["fullname"])
                return {
                    "status": "success",
                    "message": "Login fallback aktif (database sedang tidak tersedia).",
                    "user": fallback_user,
                }
        return JSONResponse(
            status_code=503,
            content={
                "status": "error",
                "message": "Database tidak dapat diakses. Gunakan akun fallback atau cek koneksi SQL Server.",
                "detail": str(exc),
            },
        )

    if not user:
        safe_record_audit(action="LOGIN", status="FAILED", detail="Username tidak ditemukan")
        return JSONResponse(
            status_code=401,
            content={"status": "error", "message": "Username tidak ditemukan", "detail": "Username tidak ditemukan"},
        )

    # Simple password check (assuming plain text for now as per discovery if needed)
    # Note: Real apps should use hashing, but we are connecting to existing DB
    if (user.uspass or "").strip() != request.password:
        safe_record_audit(action="LOGIN", status="FAILED", detail="Password salah")
        return JSONResponse(
            status_code=401,
            content={"status": "error", "message": "Password salah", "detail": "Password salah"},
        )

    if _is_account_disabled(user):
        safe_record_audit(action="LOGIN", status="FAILED", detail="Akun tidak aktif", fullname=(user.usfullnm or "").strip() or request.username)
        return JSONResponse(
            status_code=403,
            content={"status": "error", "message": "Akun tidak aktif", "detail": "Akun tidak aktif"},
        )

    safe_record_audit(action="LOGIN", status="SUCCESS", fullname=(user.usfullnm or "").strip() or request.username)
    return {
        "status": "success",
        "message": "Login berhasil",
        "user": {
            "username": (user.uslognm or "").strip(),
            "fullname": (user.usfullnm or "").strip() or (user.uslognm or "").strip(),
            "nik": (user.nik or "").strip() if user.nik is not None else "",
        }
    }
