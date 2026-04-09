from sqlalchemy import text
from app.config.database import engine

def test_connection():
    try:
        with engine.connect() as connection:
            result = connection.execute(text("SELECT 1"))
            print("Successfully connected to DB_RSKM")
            
            # List some tables to confirm discovery access
            tables_result = connection.execute(text("SELECT TOP 5 name FROM sys.tables"))
            print("\nExisting Tables in DB_RSKM:")
            for row in tables_result:
                print(f"- {row[0]}")
    except Exception as e:
        print(f"Error connecting to DB_RSKM: {e}")

if __name__ == "__main__":
    test_connection()
