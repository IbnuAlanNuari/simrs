from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.config.database import get_db
from app.models.user_log import UserLog
from app.schemas.auth import LoginRequest, LoginResponse

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/login", response_model=LoginResponse)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    # Search for user in USERLOG
    user = db.query(UserLog).filter(UserLog.uslognm == request.username).first()
    
    if not user:
        raise HTTPException(status_code=401, detail="Username tidak ditemukan")
    
    # Simple password check (assuming plain text for now as per discovery if needed)
    # Note: Real apps should use hashing, but we are connecting to existing DB
    if user.uspass != request.password:
         raise HTTPException(status_code=401, detail="Password salah")
    
    return {
        "status": "success",
        "message": "Login berhasil",
        "user": {
            "username": user.uslognm,
            "fullname": user.usfullnm,
            "nik": user.nik
        }
    }
