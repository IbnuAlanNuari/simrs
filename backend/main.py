import os
import traceback
import logging
import asyncio

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.requests import Request
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError
from app.routes import auth, audit_log, health, users, rawat_jalan
from app.config.database import engine
from app.models.audit_log import AuditLog
from app.config.archive_database import archive_engine
from app.models.audit_log_archive import AuditLogArchive
from app.services.audit_archive_service import archive_old_audit_logs

logging.basicConfig(level=logging.DEBUG)

app = FastAPI(title="SIMRS API", description="API untuk Sistem Informasi Manajemen Rumah Sakit")

# Auto-create tables only when explicitly enabled.
# This keeps normal startup read-only against the database schema.
if os.getenv("AUTO_CREATE_TABLES", "false").lower() in {"1", "true", "yes", "on"}:
    AuditLog.metadata.create_all(bind=engine)
    if archive_engine is not None:
        AuditLogArchive.metadata.create_all(bind=archive_engine)

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routes
app.include_router(auth.router)
app.include_router(audit_log.router)
app.include_router(health.router)
app.include_router(users.router)
app.include_router(rawat_jalan.router)


def _archive_interval_seconds() -> int:
    raw_value = os.getenv("AUDIT_ARCHIVE_INTERVAL_HOURS", "24").strip()
    try:
        return max(1, int(raw_value)) * 3600
    except ValueError:
        return 24 * 3600


@app.on_event("startup")
async def startup_audit_archive_worker():
    if os.getenv("AUDIT_ARCHIVE_AUTORUN", "true").lower() not in {"1", "true", "yes", "on"}:
        return

    async def _worker():
        interval = _archive_interval_seconds()
        while True:
            try:
                result = archive_old_audit_logs()
                logging.info("Audit archive worker result: %s", result)
            except Exception as exc:
                logging.error("Audit archive worker failed: %s", exc)
            await asyncio.sleep(interval)

    app.state.audit_archive_task = asyncio.create_task(_worker())


@app.on_event("shutdown")
async def shutdown_audit_archive_worker():
    task = getattr(app.state, "audit_archive_task", None)
    if task:
        task.cancel()
        try:
            await task
        except asyncio.CancelledError:
            pass


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError):
    return JSONResponse(
        status_code=503,
        content={
            "detail": "Database tidak dapat diakses atau query gagal diproses.",
            "error": str(exc),
        },
    )


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    logging.error("Unhandled exception: %s", exc)
    logging.error("Traceback:\n%s", traceback.format_exc())
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Terjadi kesalahan internal pada server.",
            "error": str(exc),
            "traceback": traceback.format_exc(),
        },
    )

@app.get("/")
def read_root():
    return {"message": "Welcome to SIMRS API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
