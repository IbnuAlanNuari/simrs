import os
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.config.archive_database import ArchiveSessionLocal
from app.config.database import SessionLocal
from app.models.audit_log import AuditLog
from app.models.audit_log_archive import AuditLogArchive


def _retention_days() -> int:
    raw_value = os.getenv("AUDIT_LOG_RETENTION_DAYS", "365").strip()
    try:
        return max(1, int(raw_value))
    except ValueError:
        return 365


def _batch_size() -> int:
    raw_value = os.getenv("AUDIT_ARCHIVE_BATCH_SIZE", "500").strip()
    try:
        return max(1, int(raw_value))
    except ValueError:
        return 500


def _is_archive_enabled() -> bool:
    return ArchiveSessionLocal is not None


def _copy_to_archive(logs: list[AuditLog], archive_db: Session) -> None:
    archive_now = datetime.utcnow()
    for log in logs:
        archive_db.add(
            AuditLogArchive(
                source_log_id=log.id,
                archived_at=archive_now,
                timestamp=log.timestamp,
                action=log.action,
                username=log.username,
                fullname=log.fullname,
                role=log.role,
                module=log.module,
                resource=log.resource,
                status=log.status,
                ip_address=log.ip_address,
                detail=log.detail,
            )
        )


def archive_old_audit_logs() -> dict:
    if not _is_archive_enabled():
        return {
            "status": "skipped",
            "message": "Archive database belum dikonfigurasi (DATABASE_ARCHIVE_URL kosong).",
            "archived": 0,
            "deleted_from_primary": 0,
        }

    retention_days = _retention_days()
    batch_size = _batch_size()
    cutoff = datetime.utcnow() - timedelta(days=retention_days)

    primary_db = SessionLocal()
    archive_db = ArchiveSessionLocal()

    try:
        old_logs = (
            primary_db.query(AuditLog)
            .filter(AuditLog.timestamp < cutoff)
            .order_by(AuditLog.timestamp.asc())
            .limit(batch_size)
            .all()
        )

        if not old_logs:
            return {
                "status": "success",
                "message": "Tidak ada data audit yang perlu diarsipkan.",
                "archived": 0,
                "deleted_from_primary": 0,
                "cutoff_utc": cutoff.isoformat(),
            }

        _copy_to_archive(old_logs, archive_db)
        archive_db.commit()

        source_ids = [log.id for log in old_logs]
        deleted_count = (
            primary_db.query(AuditLog)
            .filter(AuditLog.id.in_(source_ids))
            .delete(synchronize_session=False)
        )
        primary_db.commit()

        return {
            "status": "success",
            "message": "Arsip audit berhasil dipindahkan ke storage sekunder.",
            "archived": len(old_logs),
            "deleted_from_primary": deleted_count,
            "cutoff_utc": cutoff.isoformat(),
        }
    except Exception:
        archive_db.rollback()
        primary_db.rollback()
        raise
    finally:
        archive_db.close()
        primary_db.close()


def archive_and_delete_single_log(log: AuditLog, primary_db: Session) -> dict:
    if not _is_archive_enabled():
        raise RuntimeError("Archive database belum dikonfigurasi (DATABASE_ARCHIVE_URL kosong).")

    archive_db = ArchiveSessionLocal()
    try:
        _copy_to_archive([log], archive_db)
        archive_db.commit()

        primary_db.delete(log)
        primary_db.commit()
        return {"archived": 1, "deleted_from_primary": 1}
    except Exception:
        archive_db.rollback()
        primary_db.rollback()
        raise
    finally:
        archive_db.close()


def archive_and_clear_all_logs(primary_db: Session) -> dict:
    if not _is_archive_enabled():
        raise RuntimeError("Archive database belum dikonfigurasi (DATABASE_ARCHIVE_URL kosong).")

    total = primary_db.query(AuditLog).count()
    if total == 0:
        return {"archived": 0, "deleted_from_primary": 0}

    archive_db = ArchiveSessionLocal()
    try:
        last_id = 0
        batch_size = _batch_size()
        archived_total = 0
        while True:
            logs = (
                primary_db.query(AuditLog)
                .filter(AuditLog.id > last_id)
                .order_by(AuditLog.timestamp.asc(), AuditLog.id.asc())
                .limit(batch_size)
                .all()
            )
            if not logs:
                break
            _copy_to_archive(logs, archive_db)
            archive_db.commit()
            archived_total += len(logs)
            last_id = logs[-1].id

        deleted_count = primary_db.query(AuditLog).delete(synchronize_session=False)
        primary_db.commit()
        return {"archived": archived_total, "deleted_from_primary": deleted_count}
    except Exception:
        archive_db.rollback()
        primary_db.rollback()
        raise
    finally:
        archive_db.close()
