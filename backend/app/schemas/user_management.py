from typing import List, Optional

from pydantic import BaseModel


class UserManagementItem(BaseModel):
    username: str
    fullname: str
    nip: Optional[str] = None
    nik: Optional[str] = None
    noopr: Optional[str] = None
    status: Optional[str] = None
    stsadjust: Optional[str] = None
    kodedokter: Optional[str] = None
    userinacbg: Optional[str] = None
    account_active: bool


class UserManagementListResponse(BaseModel):
    total: int
    page: int
    per_page: int
    users: List[UserManagementItem]
