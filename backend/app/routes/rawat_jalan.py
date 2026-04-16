from datetime import date, datetime
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config.database import get_db
from app.schemas.rawat_jalan import RawatJalanListResponse

router = APIRouter(prefix="/api/rawat-jalan", tags=["Rawat Jalan"])


def _qident(name: str) -> str:
    return f"[{name.replace(']', ']]')}]"


def _find_table(db: Session, table_name: str) -> Optional[tuple[str, str]]:
    row = db.execute(
        text(
            """
            SELECT TOP 1 TABLE_SCHEMA, TABLE_NAME
            FROM INFORMATION_SCHEMA.TABLES
            WHERE TABLE_TYPE = 'BASE TABLE'
              AND LOWER(TABLE_NAME) = :table_name
            """
        ),
        {"table_name": table_name.lower()},
    ).fetchone()
    if not row:
        return None
    return row[0], row[1]


def _get_columns(db: Session, schema: str, table: str) -> set[str]:
    rows = db.execute(
        text(
            """
            SELECT COLUMN_NAME
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = :schema_name
              AND TABLE_NAME = :table_name
            """
        ),
        {"schema_name": schema, "table_name": table},
    ).fetchall()
    return {str(r[0]).upper() for r in rows}


def _pick(columns: set[str], candidates: list[str]) -> Optional[str]:
    for c in candidates:
        if c.upper() in columns:
            return c.upper()
    return None


def _format_last_visit(value) -> str:
    if value is None:
        return "-"
    if isinstance(value, datetime):
        return value.strftime("%d %b %Y, %H:%M")
    if isinstance(value, date):
        return value.strftime("%d %b %Y")
    return str(value)


@router.get("/patients", response_model=RawatJalanListResponse)
def get_rawat_jalan_patients(
    nama_pasien: Optional[str] = Query(None),
    no_rm: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    nama_filter = (nama_pasien or "").strip()
    rm_filter = (no_rm or "").strip()

    pasien_tbl = _find_table(db, "pasien")
    if not pasien_tbl:
        return {
            "patients": [],
            "stats": {"pasien_baru": 0, "kunjungan": 0, "ketersediaan_bed": 0},
            "source": "no-table:PASIEN",
        }

    schema, table = pasien_tbl
    cols = _get_columns(db, schema, table)

    rm_candidates = ["NO_PASIEN", "NOPASIEN", "NORM", "NO_RM", "NORMRM", "NOMR", "NOREKAMMEDIS"]
    name_candidates = ["NAMAPASIEN", "NAMA_PASIEN", "NMPASIEN", "NM_PASIEN", "NAMA"]
    nik_candidates = ["NIK", "NOKTP", "KTP"]
    gender_candidates = ["JK", "JENISKELAMIN", "KELAMIN", "GENDER"]
    age_candidates = ["USIA", "UMUR"]
    status_candidates = ["STATUS", "STATUSPASIEN", "STS", "STATUSRAWAT"]
    visit_date_candidates = ["TGLKUNJUNGAN", "TGLDAFTAR", "TANGGAL", "CREATED_AT", "UPDATED_AT"]

    c_rm = _pick(cols, rm_candidates)
    c_name = _pick(cols, name_candidates)
    c_nik = _pick(cols, nik_candidates)
    c_gender = _pick(cols, gender_candidates)
    c_age = _pick(cols, age_candidates)
    c_status = _pick(cols, status_candidates)
    c_visit = _pick(cols, visit_date_candidates)

    if not c_rm and not c_name:
        return {
            "patients": [],
            "stats": {"pasien_baru": 0, "kunjungan": 0, "ketersediaan_bed": 0},
            "source": "no-column:PASIEN",
        }

    table_ref = f"{_qident(schema)}.{_qident(table)} p"

    rm_expr = f"CONVERT(NVARCHAR(100), p.{_qident(c_rm)})" if c_rm else "NULL"
    name_expr = f"CONVERT(NVARCHAR(255), p.{_qident(c_name)})" if c_name else "NULL"
    nik_expr = f"CONVERT(NVARCHAR(100), p.{_qident(c_nik)})" if c_nik else "NULL"
    gender_expr = f"CONVERT(NVARCHAR(50), p.{_qident(c_gender)})" if c_gender else "NULL"
    age_expr = f"CONVERT(NVARCHAR(50), p.{_qident(c_age)})" if c_age else "NULL"
    status_expr = f"CONVERT(NVARCHAR(100), p.{_qident(c_status)})" if c_status else "NULL"
    visit_expr = f"p.{_qident(c_visit)}" if c_visit else "NULL"

    params = {
        "name_exact": nama_filter.upper(),
        "rm_exact": rm_filter.upper(),
    }
    where_clauses = []

    if nama_filter and name_expr != "NULL":
        where_clauses.append(f"UPPER(LTRIM(RTRIM({name_expr}))) = :name_exact")
    if rm_filter and rm_expr != "NULL":
        where_clauses.append(f"UPPER(LTRIM(RTRIM({rm_expr}))) = :rm_exact")

    where_sql = f"WHERE {' AND '.join(where_clauses)}" if where_clauses else ""

    order_expr = name_expr if name_expr != "NULL" else (rm_expr if rm_expr != "NULL" else "(SELECT NULL)")
    sql = f"""
        SELECT TOP {int(limit)}
            {rm_expr} AS no_rm,
            {name_expr} AS nama,
            {nik_expr} AS nik,
            {age_expr} AS usia,
            {gender_expr} AS gender,
            {status_expr} AS status,
            {visit_expr} AS terakhir_berkunjung
        FROM {table_ref}
        {where_sql}
        ORDER BY {order_expr} ASC
    """

    rows = db.execute(text(sql), params).fetchall()

    patients = []
    for r in rows:
        usia = str(r.usia).strip() if r.usia is not None else ""
        gender = str(r.gender).strip() if r.gender is not None else ""
        usia_gender = " / ".join([x for x in [usia, gender] if x]) if (usia or gender) else "-"
        status = str(r.status).strip() if r.status is not None else "-"
        patients.append(
            {
                "no_rm": str(r.no_rm).strip() if r.no_rm is not None else "-",
                "nama": str(r.nama).strip() if r.nama is not None else "-",
                "nik": str(r.nik).strip() if r.nik is not None else "-",
                "usia_gender": usia_gender,
                "status": status,
                "status_class": "bg-secondary-container text-on-secondary-container",
                "terakhir_berkunjung": _format_last_visit(r.terakhir_berkunjung),
            }
        )

    today_str = datetime.now().strftime("%d %b %Y")
    pasien_baru = sum(1 for p in patients if p["terakhir_berkunjung"].startswith(today_str))
    stats = {
        "pasien_baru": pasien_baru,
        "kunjungan": len(patients),
        "ketersediaan_bed": 0,
    }

    return {"patients": patients, "stats": stats, "source": "PASIEN"}
