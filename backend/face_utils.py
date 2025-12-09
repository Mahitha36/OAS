# face_utils.py

import cv2
import numpy as np
import face_recognition
import os
from config import ENCODINGS_PATH, FACE_DATA_DIR

def load_encodings():
    if os.path.exists(ENCODINGS_PATH):
        return np.load(ENCODINGS_PATH, allow_pickle=True).tolist()
    return []


def save_encodings(encodings):
    np.save(ENCODINGS_PATH, np.array(encodings, dtype=object))


def encode_face(image_bytes):
    np_img = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(np_img, cv2.IMREAD_COLOR)

    rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    encodings = face_recognition.face_encodings(rgb)

    if len(encodings) == 0:
        return None
    return encodings[0]


def match_face(encoding, known_encodings, tolerance=0.45):
    if not known_encodings:
        return None

    matches = face_recognition.compare_faces([e['encoding'] for e in known_encodings], encoding, tolerance)
    if True not in matches:
        return None

    idx = matches.index(True)
    return known_encodings[idx]['registrationNumber']
