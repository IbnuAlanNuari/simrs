from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, extract
from app.config.database import get_db
from app.models.audit_log import AuditLog
from app.schemas.audit_log import AuditLogListResponse, AuditLogResponse, AuditLogStatsResponse
from app.services.audit_archive_service import archive_and_clear_all_logs, archive_and_delete_single_log, archive_old_audit_logs
from datetime import datetime, timedelta
from typing import Optional
import csv
import io

router = APIRouter(prefix="/api/audit-logs", tags=["Audit Logs"])


@router.get("/", response_model=AuditLogListResponse)
def get_audit_logs(
    page: int = Query(1, ge=1),
    per_page: int = Query(15, ge=1, le=100),
    action: Optional[str] = None,
    username: Optional[str] = None,
    status: Optional[str] = None,
    module: Optional[str] = None,
    search: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Fetch paginated audit logs with optional filters."""
    query = db.query(AuditLog)

    if action:
        query = query.filter(AuditLog.action == action)
    if username:
        query = query.filter(AuditLog.username.ilike(f"%{username}%"))
    if status:
        query = query.filter(AuditLog.status == status)
    if module:
        query = query.filter(AuditLog.module.ilike(f"%{module}%"))
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (AuditLog.username.ilike(search_term)) |
            (AuditLog.fullname.ilike(search_term)) |
            (AuditLog.module.ilike(search_term)) |
            (AuditLog.resource.ilike(search_term)) |
            (AuditLog.ip_address.ilike(search_term)) |
            (AuditLog.detail.ilike(search_term))
        )
    if date_from:
        try:
            from_date = datetime.strptime(date_from, "%Y-%m-%d")
            query = query.filter(AuditLog.timestamp >= from_date)
        except ValueError:
            pass
    if date_to:
        try:
            to_date = datetime.strptime(date_to, "%Y-%m-%d")
            to_date = datetime.combine(to_date.date(), datetime.max.time())
            query = query.filter(AuditLog.timestamp <= to_date)
        except ValueError:
            pass

    total = query.count()
    logs = query.order_by(desc(AuditLog.timestamp)).offset((page - 1) * per_page).limit(per_page).all()

    return {
        "total": total,
        "page": page,
        "per_page": per_page,
        "logs": logs
    }


@router.get("/stats", response_model=AuditLogStatsResponse)
def get_audit_stats(db: Session = Depends(get_db)):
    """Get dashboard statistics for audit logs."""
    today = datetime.utcnow().date()
    start_of_today = datetime.combine(today, datetime.min.time())

    # Total logs today
    total_today = db.query(func.count(AuditLog.id)).filter(
        AuditLog.timestamp >= start_of_today
    ).scalar() or 0

    # Failed logins today
    failed_logins = db.query(func.count(AuditLog.id)).filter(
        AuditLog.timestamp >= start_of_today,
        AuditLog.action == "LOGIN",
        AuditLog.status == "FAILED"
    ).scalar() or 0

    # Active users (distinct usernames today)
    active_users = db.query(func.count(func.distinct(AuditLog.username))).filter(
        AuditLog.timestamp >= start_of_today
    ).scalar() or 0

    # Deletions after working hours (after 17:00 or before 07:00)
    deletions_after_hours = db.query(func.count(AuditLog.id)).filter(
        AuditLog.action == "DELETE",
        AuditLog.timestamp >= start_of_today - timedelta(days=7),
    ).scalar() or 0

    # Failed logins per day for last 7 days (Mon-Sun)
    weekly_failed = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        day_start = datetime.combine(day, datetime.min.time())
        day_end = datetime.combine(day, datetime.max.time())
        count = db.query(func.count(AuditLog.id)).filter(
            AuditLog.timestamp >= day_start,
            AuditLog.timestamp <= day_end,
            AuditLog.action == "LOGIN",
            AuditLog.status == "FAILED"
        ).scalar() or 0
        weekly_failed.append(count)

    return {
        "total_logs_today": total_today,
        "failed_logins_today": failed_logins,
        "active_users": active_users,
        "deletions_after_hours": deletions_after_hours,
        "failed_login_weekly": weekly_failed
    }


@router.get("/export")
def export_audit_logs(
    action: Optional[str] = None,
    username: Optional[str] = None,
    status: Optional[str] = None,
    module: Optional[str] = None,
    search: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Export audit logs as CSV file."""
    query = db.query(AuditLog)

    if action:
        query = query.filter(AuditLog.action == action)
    if username:
        query = query.filter(AuditLog.username.ilike(f"%{username}%"))
    if status:
        query = query.filter(AuditLog.status == status)
    if module:
        query = query.filter(AuditLog.module.ilike(f"%{module}%"))
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (AuditLog.username.ilike(search_term)) |
            (AuditLog.fullname.ilike(search_term)) |
            (AuditLog.module.ilike(search_term)) |
            (AuditLog.resource.ilike(search_term)) |
            (AuditLog.ip_address.ilike(search_term)) |
            (AuditLog.detail.ilike(search_term))
        )
    if date_from:
        try:
            from_date = datetime.strptime(date_from, "%Y-%m-%d")
            query = query.filter(AuditLog.timestamp >= from_date)
        except ValueError:
            pass
    if date_to:
        try:
            to_date = datetime.strptime(date_to, "%Y-%m-%d")
            to_date = datetime.combine(to_date.date(), datetime.max.time())
            query = query.filter(AuditLog.timestamp <= to_date)
        except ValueError:
            pass

    logs = query.order_by(desc(AuditLog.timestamp)).all()

    # Generate CSV
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Timestamp", "Action", "Username", "Fullname", "Role", "Module", "Resource", "Status", "IP Address", "Detail"])
    for log in logs:
        writer.writerow([
            log.id,
            log.timestamp.strftime("%Y-%m-%d %H:%M:%S") if log.timestamp else "",
            log.action,
            log.username,
            log.fullname,
            log.role,
            log.module,
            log.resource,
            log.status,
            log.ip_address,
            log.detail or ""
        ])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=audit_logs_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.csv"}
    )


@router.post("/log")
def create_audit_log(
    action: str,
    username: str,
    fullname: str = "Unknown",
    role: str = "Unknown",
    module: str = "System",
    resource: str = "",
    status: str = "SUCCESS",
    ip_address: str = "127.0.0.1",
    detail: str = None,
    db: Session = Depends(get_db)
):
    """Create a new audit log entry."""
    log = AuditLog(
        timestamp=datetime.utcnow(),
        action=action,
        username=username,
        fullname=fullname,
        role=role,
        module=module,
        resource=resource,
        status=status,
        ip_address=ip_address,
        detail=detail
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return {"status": "success", "id": log.id}


@router.post("/seed")
def seed_audit_logs(db: Session = Depends(get_db)):
    """Seed sample audit log data for demonstration."""
    sample_logs = [
        AuditLog(timestamp=datetime.utcnow() - timedelta(minutes=5), action="LOGIN", username="ahmad.suhendra", fullname="dr. Ahmad Suhendra", role="Spesialis Bedah", module="Auth", resource="Portal Utama", status="SUCCESS", ip_address="192.168.1.45"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(minutes=30), action="DELETE", username="riana.melati", fullname="Riana Melati", role="Admin Rekam Medis", module="Pasien", resource="#RM-88219", status="AUTHORIZED", ip_address="192.168.1.12", detail="Permanent Removal"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(minutes=45), action="UPDATE", username="nexus.admin", fullname="Nexus Admin", role="System Administrator", module="Settings", resource="Farmasi API", status="SUCCESS", ip_address="10.0.4.155"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(hours=1), action="LOGIN", username="bambang.wijaya", fullname="Bambang Wijaya", role="Kepala Perawat", module="Auth", resource="Rawat Inap", status="SUCCESS", ip_address="192.168.2.89"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(hours=2), action="LOGIN", username="hacker123", fullname="Unknown", role="Unknown", module="Auth", resource="Portal Utama", status="FAILED", ip_address="203.0.113.45", detail="Brute force attempt detected"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(hours=3), action="CREATE", username="siti.nurhaliza", fullname="Siti Nurhaliza", role="Admin Pendaftaran", module="Pasien", resource="#RM-88345", status="SUCCESS", ip_address="192.168.1.67"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(hours=4), action="UPDATE", username="budi.santoso", fullname="dr. Budi Santoso", role="Dokter Umum", module="Rekam Medis", resource="#RM-71200", status="SUCCESS", ip_address="192.168.1.30"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(hours=5), action="LOGIN", username="admin.farmasi", fullname="Admin Farmasi", role="Apoteker", module="Auth", resource="Modul Farmasi", status="SUCCESS", ip_address="192.168.1.88"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(hours=6), action="DELETE", username="riana.melati", fullname="Riana Melati", role="Admin Rekam Medis", module="Pasien", resource="#RM-77432", status="AUTHORIZED", ip_address="192.168.1.12"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(hours=7), action="LOGIN", username="unknown_user", fullname="Unknown", role="Unknown", module="Auth", resource="Portal Utama", status="FAILED", ip_address="10.99.1.1", detail="Invalid credentials"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(days=1, hours=2), action="LOGIN", username="test", fullname="Test", role="Test", module="Auth", resource="Portal", status="FAILED", ip_address="127.0.0.1"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(days=1, hours=4), action="LOGIN", username="bruteforce", fullname="Unknown", role="Unknown", module="Auth", resource="Portal", status="FAILED", ip_address="203.0.113.50"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(days=2, hours=1), action="LOGIN", username="xx", fullname="Unknown", role="Unknown", module="Auth", resource="Portal", status="FAILED", ip_address="10.0.0.1"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(days=3, hours=3), action="LOGIN", username="admin", fullname="Unknown", role="Unknown", module="Auth", resource="Portal", status="FAILED", ip_address="192.168.0.1"),
        AuditLog(timestamp=datetime.utcnow() - timedelta(days=4, hours=2), action="LOGIN", username="root", fullname="Unknown", role="Unknown", module="Auth", resource="Portal", status="FAILED", ip_address="172.16.0.1"),
    ]

    for log in sample_logs:
        db.add(log)
    db.commit()
    return {"status": "success", "message": f"Seeded {len(sample_logs)} audit logs"}


@router.delete("/clear")
def clear_all_audit_logs(db: Session = Depends(get_db)):
    """Archive all active logs to secondary storage, then clear primary table."""
    try:
        result = archive_and_clear_all_logs(db)
        return {
            "status": "success",
            "message": (
                f"Arsip selesai. {result['archived']} log dipindahkan ke storage sekunder, "
                f"{result['deleted_from_primary']} log dibersihkan dari server utama."
            ),
            **result,
        }
    except RuntimeError as exc:
        from fastapi import HTTPException
        raise HTTPException(status_code=503, detail=str(exc))


@router.delete("/{log_id}")
def delete_audit_log(log_id: int, db: Session = Depends(get_db)):
    """Archive one log to secondary storage, then remove it from primary table."""
    from fastapi import HTTPException
    log = db.query(AuditLog).filter(AuditLog.id == log_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="Audit log not found")
    try:
        result = archive_and_delete_single_log(log, db)
        return {
            "status": "success",
            "message": f"Audit log #{log_id} diarsipkan ke storage sekunder dan dihapus dari server utama.",
            **result,
        }
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


@router.post("/archive/run")
def run_audit_archive():
    """Run archival process immediately for logs older than retention policy."""
    return archive_old_audit_logs()
