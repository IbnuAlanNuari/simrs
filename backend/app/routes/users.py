from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.models.user_log import UserLog
from app.schemas.user_management import UserManagementListResponse

router = APIRouter(prefix="/api/users", tags=["User Management"])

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


def _clean(value) -> Optional[str]:
    if value is None:
        return None
    text = str(value).strip()
    return text if text else None


def _is_active(status: Optional[str], stsadjust: Optional[str]) -> bool:
    for raw in (status, stsadjust):
        if raw is None:
            continue
        if str(raw).strip().upper() in INACTIVE_STATUS_VALUES:
            return False
    return True


@router.get("/", response_model=UserManagementListResponse)
def get_users(
    page: int = Query(1, ge=1),
    per_page: int = Query(15, ge=1, le=200),
    search: Optional[str] = None,
    active_only: Optional[bool] = None,
    db: Session = Depends(get_db),
):
    query = db.query(UserLog)

    if search:
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                func.rtrim(UserLog.uslognm).ilike(term),
                func.rtrim(UserLog.usfullnm).ilike(term),
                func.rtrim(UserLog.nip).ilike(term),
                func.rtrim(UserLog.nik).ilike(term),
                func.rtrim(UserLog.noopr).ilike(term),
            )
        )

    rows = query.order_by(func.rtrim(UserLog.usfullnm).asc(), func.rtrim(UserLog.uslognm).asc()).all()

    users = []
    for row in rows:
        status = _clean(row.status)
        stsadjust = _clean(row.stsadjust)
        active = _is_active(status, stsadjust)
        if active_only is True and not active:
            continue
        if active_only is False and active:
            continue

        users.append(
            {
                "username": _clean(row.uslognm) or "-",
                "fullname": _clean(row.usfullnm) or (_clean(row.uslognm) or "-"),
                "nip": _clean(row.nip),
                "nik": _clean(row.nik),
                "noopr": _clean(row.noopr),
                "status": status,
                "stsadjust": stsadjust,
                "kodedokter": _clean(row.kodedokter),
                "userinacbg": _clean(row.userinacbg),
                "account_active": active,
            }
        )

    total = len(users)
    start = (page - 1) * per_page
    end = start + per_page
    paginated = users[start:end]

    return {
        "total": total,
        "page": page,
        "per_page": per_page,
        "users": paginated,
    }
