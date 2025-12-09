# backend/db_utils.py

import psycopg2
import psycopg2.extras
import numpy as np
import os
import bcrypt
from dotenv import load_dotenv
from datetime import datetime

# --- LOAD ENVIRONMENT VARIABLES ---
load_dotenv()

def get_db_connection():
    """Establishes a connection to the Supabase PostgreSQL database."""
    try:
        conn_string = os.getenv("SUPABASE_URI")
        conn = psycopg2.connect(conn_string)
        return conn
    except (psycopg2.OperationalError, KeyError) as e:
        print(f"🔴 Could not connect to the database: {e}")
        return None

# --- AUTHENTICATION & USER MANAGEMENT ---

def create_user(data):
    """Creates a new user with hashed password."""
    conn = get_db_connection()
    if not conn: return None
    try:
        hashed_password = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt())
        with conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
            sql = """
                INSERT INTO users ("firstName", "lastName", email, phone, role, department, "registrationNumber", password)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id, "firstName", "lastName", email, phone, role, department, "registrationNumber";
            """
            cur.execute(sql, (
                data.get('firstName'), data.get('lastName'), data.get('email'),
                data.get('phone'), data.get('role'), data.get('department'),
                data.get('registrationNumber'), hashed_password.decode('utf-8')
            ))
            new_user = cur.fetchone()
            conn.commit()
            return dict(new_user) if new_user else None
    except Exception as e:
        print(f"🔴 Error creating user: {e}")
        if conn: conn.rollback()
        return None
    finally:
        if conn: conn.close()

def find_user_by_email(email):
    """Find a user by email."""
    conn = get_db_connection()
    if not conn: return None
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
            cur.execute("SELECT * FROM users WHERE email = %s", (email,))
            user = cur.fetchone()
        return dict(user) if user else None
    except Exception as e:
        print(f"🔴 Error finding user by email: {e}")
        return None
    finally:
        if conn: conn.close()

def verify_user_credentials(user_id, password, role):
    """Verifies credentials and role of a user."""
    conn = get_db_connection()
    if not conn: return None
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
            sql = """
                SELECT id, "firstName", "lastName", email, phone, role, department, "registrationNumber", password
                FROM users
                WHERE (email = %s OR "registrationNumber" = %s) AND role = %s;
            """
            cur.execute(sql, (user_id, user_id, role))
            user = cur.fetchone()
        if not user: return None
        if bcrypt.checkpw(password.encode('utf-8'), user['password'].encode('utf-8')):
            user_info = dict(user)
            del user_info['password']
            return user_info
        return None
    except Exception as e:
        print(f"🔴 Error verifying credentials: {e}")
        return None
    finally:
        if conn: conn.close()

# --- FACE ENROLLMENT / RECOGNITION ---

def add_face_embedding(name, reg_no, embedding):
    """Insert or update a face embedding."""
    conn = get_db_connection()
    if not conn: return False
    try:
        with conn.cursor() as cur:
            embedding_bytes = embedding.tobytes()
            cur.execute("SELECT id FROM faces WHERE reg_no = %s", (reg_no,))
            if cur.fetchone():
                cur.execute("UPDATE faces SET name = %s, embedding = %s WHERE reg_no = %s", (name, embedding_bytes, reg_no))
            else:
                cur.execute("INSERT INTO faces (name, reg_no, embedding) VALUES (%s, %s, %s)", (name, reg_no, embedding_bytes))
            conn.commit()
            return True
    except Exception as e:
        print(f"🔴 Error saving face to database: {e}")
        conn.rollback()
        return False
    finally:
        if conn: conn.close()

def load_known_embeddings_facenet():
    """Load all face embeddings."""
    conn = get_db_connection()
    if not conn: return np.array([]), []
    embeddings, reg_nos = [], []
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT reg_no, embedding FROM faces")
            data = cur.fetchall()
            for reg_no, emb_blob in data:
                emb = np.frombuffer(emb_blob, dtype=np.float32).reshape(1, -1)
                embeddings.append(emb)
                reg_nos.append(reg_no)
    except Exception as e:
        print(f"🔴 Error loading embeddings: {e}")
    finally:
        if conn: conn.close()
    if not embeddings: return np.array([]), []
    return np.vstack(embeddings), reg_nos

def delete_face(reg_no):
    """Deletes a face embedding."""
    conn = get_db_connection()
    if not conn: return False
    try:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM faces WHERE reg_no = %s", (reg_no,))
            deleted = cur.rowcount
            conn.commit()
            return deleted > 0
    except Exception as e:
        print(f"🔴 Error deleting face: {e}")
        conn.rollback()
        return False
    finally:
        if conn: conn.close()

def get_students_without_faces():
    """Returns students who don't have faces enrolled."""
    conn = get_db_connection()
    if not conn: return []
    students = []
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
            sql = """
                SELECT u.id, u."firstName", u."lastName", u."registrationNumber", u.department
                FROM users u LEFT JOIN faces f ON u."registrationNumber" = f.reg_no
                WHERE u.role = 'student' AND f.id IS NULL;
            """
            cur.execute(sql)
            for row in cur.fetchall():
                students.append(dict(row))
    except Exception as e:
        print(f"🔴 Error fetching unenrolled students: {e}")
    finally:
        if conn: conn.close()
    return students

# --- SESSION MANAGEMENT ---

def create_session(data):
    """Creates a session."""
    conn = get_db_connection()
    if not conn: return None
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
            sql = """
                INSERT INTO sessions (session_name, subject, department, year, section, faculty_email)
                VALUES (%s, %s, %s, %s, %s, %s)
                RETURNING *;
            """
            cur.execute(sql, (
                data.get('sessionName'), data.get('subject'), data.get('department'),
                data.get('year'), data.get('section'), data.get('facultyEmail')
            ))
            session = cur.fetchone()
            conn.commit()
            return dict(session) if session else None
    except Exception as e:
        print(f"🔴 Error creating session: {e}")
        conn.rollback()
        return None
    finally:
        if conn: conn.close()

# --- ATTENDANCE ---

def log_attendance(reg_no, session_name):
    """Marks attendance if not already marked."""
    conn = get_db_connection()
    if not conn: return None, "Database connection failed."
    now = datetime.now()
    date_str, time_str = now.strftime("%Y-%m-%d"), now.strftime("%H:%M:%S")
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
            cur.execute('SELECT "firstName", "lastName" FROM users WHERE "registrationNumber" = %s', (reg_no,))
            user = cur.fetchone()
            if not user: return None, f"No student with reg_no {reg_no}"
            name = f"{user['firstName']} {user['lastName']}"

            cur.execute("SELECT id FROM attendance WHERE reg_no = %s AND date = %s AND session_name = %s", (reg_no, date_str, session_name))
            if cur.fetchone(): return name, "Already marked for this session."

            cur.execute("""
                INSERT INTO attendance (name, reg_no, time, date, status, mode, session_name)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (name, reg_no, time_str, date_str, 'Present', 'In-Person', session_name))
            conn.commit()
            return name, "Attendance marked successfully!"
    except Exception as e:
        print(f"🔴 Error logging attendance: {e}")
        conn.rollback()
        return None, "Error marking attendance."
    finally:
        if conn: conn.close()

# --- DASHBOARD ---

def get_student_dashboard_data(reg_no):
    """Returns dashboard stats for a student."""
    conn = get_db_connection()
    if not conn: return None
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
            cur.execute("SELECT subject, total_classes FROM sessions;")
            session_rows = cur.fetchall()
            if not session_rows: return None
            totals = {row['subject']: row['total_classes'] for row in session_rows}

            cur.execute("SELECT session_name FROM attendance WHERE reg_no = %s AND status = 'Present';", (reg_no,))
            records = cur.fetchall()

            subject_attended = {}
            for rec in records:
                base_name = rec['session_name'].split(' - ')[0]
                subject_attended[base_name] = subject_attended.get(base_name, 0) + 1

            subject_list = []
            total_attended = 0
            total_classes = 0
            for subject, total in totals.items():
                attended = subject_attended.get(subject, 0)
                percentage = round((attended / total) * 100, 1) if total > 0 else 0
                subject_list.append({"subjectName": subject, "attended": attended, "total": total, "percentage": percentage})
                total_attended += attended
                total_classes += total

            overall_percentage = round((total_attended / total_classes) * 100) if total_classes > 0 else 0
            return {
                "overallStats": {
                    "overallPercentage": overall_percentage,
                    "classesAttended": total_attended,
                    "classesMissed": total_classes - total_attended,
                    "totalSubjects": len(totals)
                },
                "subjectWise": subject_list
            }
    except Exception as e:
        print(f"🔴 Error getting dashboard: {e}")
        return None
    finally:
        if conn: conn.close()

def get_all_students():
    """Fetches all students and their face enrollment status."""
    conn = get_db_connection()
    if not conn: return []
    students = []
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
            sql = """
                SELECT u.id, u."firstName", u."lastName", u."registrationNumber", u.department, u.email,
                CASE WHEN f.id IS NOT NULL THEN TRUE ELSE FALSE END AS enrolled
                FROM users u
                LEFT JOIN faces f ON u."registrationNumber" = f.reg_no
                WHERE u.role = 'student';
            """
            cur.execute(sql)
            for row in cur.fetchall():
                student_data = dict(row)
                student_data['name'] = f"{student_data.pop('firstName')} {student_data.pop('lastName')}"
                students.append(student_data)
    except Exception as e:
        print(f"🔴 Error fetching students: {e}")
    finally:
        if conn: conn.close()
    return students
def get_all_sessions():
    """Fetches all sessions for ManageSessions UI."""
    conn = get_db_connection()
    if not conn:
        return []

    sessions = []
    try:
        with conn.cursor(cursor_factory=psycopg2.extras.DictCursor) as cur:
            cur.execute(
                """
                SELECT id, session_name, subject, department, year, section, faculty_email
                FROM sessions
                ORDER BY id DESC;
                """
            )
            rows = cur.fetchall()
            for row in rows:
                sessions.append({
                    "id": row["id"],
                    "sessionName": row["session_name"],
                    "subject": row["subject"],
                    "department": row["department"],
                    "year": row["year"],
                    "section": row["section"],
                    "facultyEmail": row["faculty_email"],
                    # For now we don’t calculate these; can be filled later
                    "studentsCount": None,
                    "attendanceRate": None,
                    "createdAt": None,
                })
    except Exception as e:
        print(f"🔴 Error fetching sessions: {e}")
    finally:
        if conn:
            conn.close()

    return sessions
