# main.py
import cv2
import torch
import numpy as np
from facenet_pytorch import MTCNN, InceptionResnetV1
import pyttsx3
from sklearn.metrics.pairwise import cosine_similarity
import db_utils  # local utilities for DB operations

# Set device
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

# Initialize FaceNet models
mtcnn = MTCNN(image_size=160, margin=0, min_face_size=20, device=device, keep_all=False)
model = InceptionResnetV1(pretrained='vggface2').eval().to(device)

# Initialize TTS
engine = pyttsx3.init()

# --- LOAD KNOWN FACES FROM DATABASE ---
print("[INFO] Loading known faces from database...")
known_embeddings, known_reg_nos = db_utils.load_known_embeddings_facenet()

if known_embeddings is None or len(known_reg_nos) == 0 or known_embeddings.size == 0:
    print("[ERROR] No faces loaded from the database. Exiting.")
    exit()

# Build reg_no -> name mapping from students table (so we can announce names)
students = db_utils.get_all_students()
reg_to_name = {}
for s in students:
    # db_utils.get_all_students returns 'registrationNumber' and 'name'
    reg = s.get("registrationNumber") or s.get("registrationNumber".lower()) or s.get("reg_no") or s.get("registrationnumber")
    # fallback try other keys
    if not reg:
        # try common alternative keys
        for k in ("registrationNumber", "registrationnumber", "reg_no", "regNo"):
            if k in s:
                reg = s[k]
                break
    if reg:
        reg_to_name[str(reg)] = s.get("name") or f"Student {reg}"

# Convert embeddings to correct shape if needed (should be (N, D))
known_embeddings = np.array(known_embeddings)
print(f"[INFO] Loaded {len(known_reg_nos)} known faces for recognition.")

# Start webcam
cap = cv2.VideoCapture(0)
print("[INFO] Showing webcam. It will auto-exit after marking attendance.")

THRESHOLD = 0.6  # similarity threshold

while True:
    ret, frame = cap.read()
    if not ret:
        break

    img_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    face_tensor = mtcnn(img_rgb)

    if face_tensor is not None:
        # get embedding for detected face
        face_embedding = model(face_tensor.unsqueeze(0).to(device)).detach().cpu().numpy()

        # Compare with known embeddings
        similarities = cosine_similarity(face_embedding, known_embeddings)[0]
        best_match_idx = np.argmax(similarities)
        best_score = float(similarities[best_match_idx])

        if best_score > THRESHOLD:
            reg_no = known_reg_nos[best_match_idx]
            reg_no_str = str(reg_no)
            name = reg_to_name.get(reg_no_str, f"Student {reg_no_str}")

            # Use log_attendance which checks for duplicates and inserts if not already marked
            student_name, message = db_utils.log_attendance(reg_no, "offline")
            if student_name:
                print(f"[INFO] {student_name}: {message}")
                engine.say(f"Hello {student_name}. {message}")
                engine.runAndWait()
            else:
                # If student_name is None, db_utils.log_attendance may have returned an error message
                print(f"[ERROR] Could not mark attendance: {message}")
                engine.say(message)
                engine.runAndWait()

            # break after attempting to mark (so we don't loop forever)
            break
        else:
            # Unknown face - overlay text
            cv2.putText(frame, "Unknown", (30, 30), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 2)

    cv2.imshow("Smart Attendance", frame)

    if cv2.waitKey(1) & 0xFF == 27:  # Press ESC to quit
        break

cap.release()
cv2.destroyAllWindows()
