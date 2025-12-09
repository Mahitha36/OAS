# config.py

import os
from dotenv import load_dotenv

load_dotenv()

DB_PATH = os.getenv("DB_PATH", "students.db")
FACE_DATA_DIR = os.getenv("FACE_DATA_DIR", "uploads/faces")
MODEL_DIR = os.getenv("MODEL_DIR", "models")
ENCODINGS_PATH = os.path.join(MODEL_DIR, "encodings.npy")

SECRET_KEY = os.getenv("SECRET_KEY", "supersecretkey")
