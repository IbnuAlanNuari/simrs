import os
from urllib.parse import urlparse

import pyodbc
from dotenv import load_dotenv

load_dotenv()


def build_connection_string(raw_url: str, driver: str) -> tuple[str, str, str, str]:
    parsed = urlparse(raw_url)
    userinfo, server = parsed.netloc.rsplit("@", 1)
    username, password = userinfo.split(":", 1)
    database = parsed.path.lstrip("/")

    conn_parts = [
        f"DRIVER={{{driver}}}",
        f"SERVER={server}",
        f"DATABASE={database}",
        f"UID={username}",
        f"PWD={password}",
        "Connection Timeout=5",
    ]
    if "odbc driver" in driver.lower():
        conn_parts.extend(["Encrypt=no", "TrustServerCertificate=yes"])

    conn_str = ";".join(conn_parts) + ";"
    return conn_str, server, database, username


raw_url = os.getenv("DATABASE_URL")
if not raw_url:
    raise RuntimeError("DATABASE_URL is not set")

drivers_to_try = []
preferred_driver = os.getenv("DATABASE_DRIVER")
if preferred_driver:
    drivers_to_try.append(preferred_driver)

drivers_to_try.extend([
    "ODBC Driver 17 for SQL Server",
    "SQL Server",
    "SQL Server Native Client 11.0",
])

available = set(pyodbc.drivers())
drivers_to_try = [driver for driver in drivers_to_try if driver in available]

print("Available drivers:", ", ".join(pyodbc.drivers()))

last_error = None
for driver in dict.fromkeys(drivers_to_try):
    conn_str, server, database, username = build_connection_string(raw_url, driver)
    print(f"\nTrying driver={driver}, server={server}, database={database}, user={username}")
    try:
        conn = pyodbc.connect(conn_str)
        cursor = conn.cursor()
        cursor.execute("SELECT 1")
        print("Direct pyodbc connection successful!")

        cursor.execute("SELECT TOP 5 name FROM sys.tables ORDER BY name")
        print("Tables found:")
        for row in cursor.fetchall():
            print(f"- {row[0]}")
        conn.close()
        raise SystemExit(0)
    except Exception as e:
        last_error = e
        print(f"Direct pyodbc error: {e}")

raise SystemExit(f"All driver attempts failed. Last error: {last_error}")
