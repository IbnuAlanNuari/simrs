from typing import List, Optional

from pydantic import BaseModel


class RawatJalanPatientItem(BaseModel):
    no_rm: Optional[str] = None
    nama: Optional[str] = None
    nik: Optional[str] = None
    usia_gender: Optional[str] = None
    status: Optional[str] = None
    status_class: str = "bg-secondary-container text-on-secondary-container"
    terakhir_berkunjung: Optional[str] = None


class RawatJalanStats(BaseModel):
    pasien_baru: int = 0
    kunjungan: int = 0
    ketersediaan_bed: int = 0


class RawatJalanListResponse(BaseModel):
    patients: List[RawatJalanPatientItem]
    stats: RawatJalanStats
    source: str
