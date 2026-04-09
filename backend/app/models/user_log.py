from sqlalchemy import Column, String, CHAR
from app.config.database import Base

class UserLog(Base):
    __tablename__ = "USERLOG"

    # Assuming USLOGNM is the primary key or unique identifier for login
    # In SQL Server, we might need to specify primary_key=True even if not in DB for SQLAlchemy usage
    uslognm = Column("USLOGNM", String, primary_key=True)
    noopr = Column("NOOPR", String)
    usfullnm = Column("USFULLNM", String)
    uspass = Column("USPASS", String)
    status = Column("STATUS", CHAR)
    stsadjust = Column("STSADJUST", CHAR)
    nik = Column("NIK", String)
    nip = Column("NIP", String)
    userinacbg = Column("USERINACBG", String)
    passinacbg = Column("PASSINACBG", String)
    kodedokter = Column("KODEDOKTER", CHAR)
