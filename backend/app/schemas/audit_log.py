from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class AuditLogResponse(BaseModel):
    id: int
    timestamp: Optional[datetime] = None
    action: Optional[str] = None
    username: Optional[str] = None
    fullname: Optional[str] = None
    role: Optional[str] = None
    module: Optional[str] = None
    resource: Optional[str] = None
    status: Optional[str] = None
    ip_address: Optional[str] = None
    detail: Optional[str] = None

    class Config:
        from_attributes = True

class AuditLogListResponse(BaseModel):
    total: int
    page: int
    per_page: int
    logs: List[AuditLogResponse]

class AuditLogStatsResponse(BaseModel):
    total_logs_today: int
    failed_logins_today: int
    active_users: int
    deletions_after_hours: int
    failed_login_weekly: List[int]  # 7 days Mon-Sun
