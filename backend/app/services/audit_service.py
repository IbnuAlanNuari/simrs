from sqlalchemy.orm import Session
from app.models.audit_log import AuditLog
from datetime import datetime


def record_audit(
    db: Session,
    action: str,
    username: str,
    fullname: str = "Unknown",
    role: str = "Unknown",
    module: str = "System",
    resource: str = "",
    status: str = "SUCCESS",
    ip_address: str = "127.0.0.1",
    detail: str = None
):
    """
    Record an audit log entry into the AUDIT_LOG table.
    Call this from any route to automatically log user activity.
    """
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
    return log
