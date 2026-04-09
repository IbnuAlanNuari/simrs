import pyodbc
from dotenv import load_dotenv
import os

load_dotenv()

conn_str = os.getenv("DATABASE_URL").replace("mssql+pyodbc://", "DRIVER={ODBC Driver 17 for SQL Server};SERVER=")
# Adjust connection string for direct pyodbc
# URL: mssql+pyodbc://DESKTOP-SQVB192/DB_RSKM?driver=ODBC+Driver+17+for+SQL+Server&trusted_connection=yes
# pyodbc: DRIVER={ODBC Driver 17 for SQL Server};SERVER=DESKTOP-SQVB192;DATABASE=DB_RSKM;Trusted_Connection=yes;

raw_url = os.getenv("DATABASE_URL")
server = raw_url.split("//")[1].split("/")[0]
db = raw_url.split("/")[-1].split("?")[0]

pyodbc_str = f"DRIVER={{ODBC Driver 17 for SQL Server}};SERVER={server};DATABASE={db};Trusted_Connection=yes;"

print(f"Connecting with: {pyodbc_str}")

try:
    conn = pyodbc.connect(pyodbc_str, timeout=5)
    cursor = conn.cursor()
    cursor.execute("SELECT 1")
    print("Direct pyodbc connection successful!")
    
    cursor.execute("SELECT TOP 5 name FROM sys.tables")
    print("\nTables found:")
    for row in cursor.fetchall():
        print(f"- {row[0]}")
    conn.close()
except Exception as e:
    print(f"Direct pyodbc error: {e}")
