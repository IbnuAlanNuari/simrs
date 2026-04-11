from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import auth, audit_log
from app.config.database import engine
from app.models.audit_log import AuditLog

app = FastAPI(title="SIMRS API", description="API untuk Sistem Informasi Manajemen Rumah Sakit")

# Auto-create tables that don't exist yet
AuditLog.metadata.create_all(bind=engine)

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

@app.get("/")
def read_root():
    return {"message": "Welcome to SIMRS API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
