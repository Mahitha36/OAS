# backend/seed.py

import psycopg2
import psycopg2.extras
import bcrypt
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

def get_db_connection():
    """Connects to Supabase PostgreSQL using URI from .env"""
    conn_string = os.getenv("SUPABASE_URI")

    if not conn_string:
        raise Exception("SUPABASE_URI not found in environment variables.")

    try:
        # Force sslmode=require for Supabase
        if "sslmode" not in conn_string:
            conn_string += "?sslmode=require"

        print("🔄 Connecting to Supabase...")
        conn = psycopg2.connect(conn_string)
        print("🟢 Connected successfully!")
        return conn

    except Exception as e:
        print("🔴 Failed to connect to the database.")
        print(f"    Error: {e}")
        raise  # rethrow error so seeding stops


def seed_users():
    """Inserts predefined admin and faculty users into the database."""

    users_to_create = [
        {
            "firstName": "Admin",
            "lastName": "User",
            "email": "admin@university.edu",
            "phone": "0000000000",
            "role": "admin",
            "department": "Administration",
            "registrationNumber": None,
            "password": "adminpassword123"
        },
        {
            "firstName": "John",
            "lastName": "Smith",
            "email": "john.smith@university.edu",
            "phone": "1111111111",
            "role": "faculty",
            "department": "CSE",
            "registrationNumber": None,
            "password": "facultypassword123"
        },
        {
            "firstName": "John",
            "lastName": "Smith",
            "email": "john@university.edu",
            "phone": "111111111",
            "role": "faculty",
            "department": "CSE",
            "registrationNumber": None,
            "password": "faculty123"
        },
        {
            "firstName": "Kavya",
            "lastName": "Pushpala",
            "email": "kavya@university.edu",
            "phone": "111111111",
            "role": "student",
            "department": "CSE",
            "registrationNumber": "23B91A54E3",
            "password": "kavya123"
        }
    ]

    conn = None  # IMPORTANT: initialize to avoid UnboundLocalError

    try:
        conn = get_db_connection()

        with conn.cursor() as cur:
            for user in users_to_create:
                print(f"\n➡️ Seeding user: {user['email']}")

                # Check if user already exists
                cur.execute("SELECT id FROM users WHERE email = %s", (user['email'],))
                if cur.fetchone():
                    print(f"🟡 User {user['email']} already exists. Skipping.")
                    continue

                # Hash password
                hashed_pw = bcrypt.hashpw(user['password'].encode("utf-8"), bcrypt.gensalt())

                # Insert new user
                sql = """
                    INSERT INTO users ("firstName", "lastName", email, phone, role, department, "registrationNumber", password)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s);
                """

                cur.execute(sql, (
                    user["firstName"],
                    user["lastName"],
                    user["email"],
                    user["phone"],
                    user["role"],
                    user["department"],
                    user["registrationNumber"],
                    hashed_pw.decode("utf-8")
                ))

                print(f"✅ User {user['email']} created successfully.")

            conn.commit()
            print("\n🎉 Database seeding complete!")

    except Exception as e:
        print(f"\n🔴 Error while seeding: {e}")
        if conn:
            conn.rollback()

    finally:
        if conn:
            conn.close()
            print("🔒 Database connection closed.")


if __name__ == "__main__":
    seed_users()
