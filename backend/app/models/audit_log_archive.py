from datetime import datetime

from sqlalchemy import Column, DateTime, Integer, String, Text

from app.config.archive_database import ArchiveBase


class AuditLogArchive(ArchiveBase):
    __tablename__ = "AUDIT_LOG_ARCHIVE"

    id = Column("ID", Integer, primary_key=True, autoincrement=True)
    source_log_id = Column("SOURCE_LOG_ID", Integer, nullable=False, index=True)
    archived_at = Column("ARCHIVED_AT", DateTime, default=datetime.utcnow, nullable=False)

    timestamp = Column("TIMESTAMP", DateTime, default=datetime.utcnow)
    action = Column("ACTION", String(50))
    username = Column("USERNAME", String(100))
    fullname = Column("FULLNAME", String(200))
    role = Column("ROLE", String(100))
    module = Column("MODULE", String(100))
    resource = Column("RESOURCE", String(200))
    status = Column("STATUS", String(20))
    ip_address = Column("IP_ADDRESS", String(45))
    detail = Column("DETAIL", Text, nullable=True)
