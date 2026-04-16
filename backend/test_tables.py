import pyodbc

conn_str = 'DRIVER={ODBC Driver 17 for SQL Server};SERVER=DESKTOP-SQVB192;DATABASE=DB_RSKM;UID=sa;PWD=12345678'
conn = pyodbc.connect(conn_str)
cursor = conn.cursor()

cursor.execute("SELECT TOP 5 TGLINPUT, TGLWKTPANGGIL FROM REGDR WHERE TGLINPUT IS NOT NULL ORDER BY TGLINPUT DESC")
for row in cursor.fetchall():
    print(row)
