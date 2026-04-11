from sqlalchemy import Column, Integer, String, DateTime, Text
from app.config.database import Base
from datetime import datetime

class AuditLog(Base):
    __tablename__ = "AUDIT_LOG"

    id = Column("ID", Integer, primary_key=True, autoincrement=True)
    timestamp = Column("TIMESTAMP", DateTime, default=datetime.utcnow)
    action = Column("ACTION", String(50))        # LOGIN, LOGOUT, UPDATE, DELETE, CREATE
    username = Column("USERNAME", String(100))
    fullname = Column("FULLNAME", String(200))
    role = Column("ROLE", String(100))
    module = Column("MODULE", String(100))        # Auth, Pasien, Farmasi, Settings, etc.
    resource = Column("RESOURCE", String(200))    # Specific resource ID or description
    status = Column("STATUS", String(20))         # SUCCESS, FAILED, AUTHORIZED
    ip_address = Column("IP_ADDRESS", String(45))
    detail = Column("DETAIL", Text, nullable=True)
