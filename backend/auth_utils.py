# auth_utils.py

import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash
from config import DB_PATH

def create_user(userId, password, role, firstName=None, lastName=None, reg_no=None):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    hash_pw = generate_password_hash(password)
    cursor.execute("""
        INSERT INTO users (userId, password, role, firstName, lastName, registrationNumber)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (userId, hash_pw, role, firstName, lastName, reg_no))

    conn.commit()
    conn.close()
    return True


def authenticate(userId, password):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM users WHERE userId = ?", (userId,))
    user = cursor.fetchone()
    conn.close()

    if not user:
        return None

    stored_pw = user[2]
    if not check_password_hash(stored_pw, password):
        return None

    return {
        "userId": user[1],
        "role": user[3],
        "firstName": user[4],
        "lastName": user[5],
        "registrationNumber": user[6]
    }
