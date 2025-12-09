# backend/server.py

from flask import Flask, jsonify, request
from flask_cors import CORS
import db_utils
import numpy as np
import torch
import cv2
from facenet_pytorch import MTCNN, InceptionResnetV1
from sklearn.metrics.pairwise import cosine_similarity
import os
from dotenv import load_dotenv

# 🆕 Import liveness model
from liveness_model import LivenessModel

# --- LOAD ENVIRONMENT VARIABLES ---
load_dotenv()
print("✅ Environment variables loaded.")

# --- MODEL INITIALIZATION ---
print("🔌 Initializing FaceNet models...")
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

# keep_all=True so we can detect multiple faces in one frame
mtcnn = MTCNN(
    image_size=160,
    margin=0,
    min_face_size=20,
    device=device,
    keep_all=True
)
resnet = InceptionResnetV1(pretrained='vggface2').eval().to(device)
print(f"✅ Face models loaded successfully on {device}.")

# 🆕 Initialize global liveness model once
print("🟢 Initializing liveness model...")
liveness_model = LivenessModel()
print("✅ Liveness model ready.")

# --- LOAD KNOWN FACES INTO MEMORY ON STARTUP ---
print("👤 Loading known faces from database...")
KNOWN_FACE_EMBEDDINGS, KNOWN_FACE_REG_NOS = db_utils.load_known_embeddings_facenet()
if KNOWN_FACE_EMBEDDINGS is None:
    KNOWN_FACE_EMBEDDINGS = np.array([])
print(f"✅ {len(KNOWN_FACE_REG_NOS)} faces loaded into memory.")

# --- FLASK APP ---
app = Flask(__name__)
CORS(app)

# --- API ENDPOINTS ---

@app.route('/api/signup', methods=['POST'])
def handle_signup():
    data = request.get_json()
    try:
        if db_utils.find_user_by_email(data.get('email')):
            return jsonify({'message': 'User with this email already exists.'}), 409
        new_user = db_utils.create_user(data)
        if not new_user:
            raise Exception("Could not create user.")
        return jsonify(new_user)
    except Exception as e:
        print(f"🔴 Error in handle_signup: {e}")
        return jsonify({'message': 'An internal server error occurred.'}), 500


@app.route('/api/login', methods=['POST'])
def handle_login():
    data = request.get_json()
    user_id = data.get('userId')
    password = data.get('password')
    role = data.get('role')

    if not all([user_id, password, role]):
        return jsonify({'message': 'Missing userId, password, or role'}), 400

    try:
        verified_user = db_utils.verify_user_credentials(user_id, password, role)
        if verified_user:
            return jsonify(verified_user)
        else:
            return jsonify({'message': 'Invalid credentials or role'}), 401
    except Exception as e:
        print(f"🔴 Error in handle_login: {e}")
        return jsonify({'message': 'An internal server error occurred.'}), 500


@app.route('/api/create-session', methods=['POST'])
def handle_create_session():
    data = request.get_json()
    if not data or not data.get('sessionName') or not data.get('subject'):
        return jsonify({'message': 'Session Name and Subject are required.'}), 400
    try:
        new_session = db_utils.create_session(data)
        if new_session:
            return jsonify(new_session), 201
        else:
            return jsonify({'message': 'Failed to create session.'}), 500
    except Exception as e:
        print(f"🔴 Error in /api/create-session: {e}")
        return jsonify({'message': 'An internal server error occurred.'}), 500


@app.route('/api/students-without-faces', methods=['GET'])
def get_unenrolled_students():
    try:
        students = db_utils.get_students_without_faces()
        return jsonify(students)
    except Exception as e:
        print(f"🔴 Error in /api/students-without-faces: {e}")
        return jsonify({'message': 'An internal server error occurred.'}), 500


@app.route('/api/student-dashboard/<reg_no>', methods=['GET'])
def get_student_dashboard(reg_no):
    try:
        data = db_utils.get_student_dashboard_data(reg_no)
        if data:
            return jsonify(data)
        else:
            return jsonify({'message': 'No attendance data found for this student.'}), 404
    except Exception as e:
        print(f"🔴 Error in /api/student-dashboard: {e}")
        return jsonify({'message': 'An internal server error occurred.'}), 500


@app.route('/api/register-face', methods=['POST'])
def handle_face_registration():
    """
    Enroll a student's face with multiple captured images.
    Uses mtcnn(keep_all=True), but for each image we take the FIRST detected face
    (assuming only one student is in frame during enrollment).
    """
    global KNOWN_FACE_EMBEDDINGS, KNOWN_FACE_REG_NOS

    try:
        files = request.files.getlist('images[]')
        name = request.form.get('name')
        reg_no = request.form.get('reg_no')

        if not all([files, name, reg_no]):
            return jsonify({'message': 'Missing images, name, or registration number'}), 400

        embeddings = []

        for idx, file in enumerate(files):
            try:
                img_bytes = file.read()
                nparr = np.frombuffer(img_bytes, np.uint8)
                img_bgr = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

                if img_bgr is None:
                    print(f"🔴 Image {idx} decode failed (cv2.imdecode returned None)")
                    continue

                img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)

                faces_tensor = mtcnn(img_rgb)
                if faces_tensor is None:
                    print(f"🟡 No face detected in enrollment image {idx}")
                    continue

                # mtcnn(keep_all=True) -> (N, 3, 160,160)
                # For enrollment we assume ONE student => use first face
                if faces_tensor.ndim == 4:
                    face_tensor = faces_tensor[0]
                else:
                    face_tensor = faces_tensor

                with torch.no_grad():
                    emb = resnet(face_tensor.unsqueeze(0).to(device)).detach().cpu().numpy()

                embeddings.append(emb)
            except Exception as e:
                print(f"🔴 Error processing enrollment image {idx}: {e}")
                continue

        if not embeddings:
            return jsonify({'message': 'No valid faces detected in uploaded images.'}), 400

        # Average all embeddings from this student to get one stable template
        final_embedding = np.mean(embeddings, axis=0)

        success = db_utils.add_face_embedding(name, reg_no, final_embedding)

        if not success:
            return jsonify({'message': 'Failed to save face to database.'}), 500

        # Reload into memory so recognition uses latest data
        KNOWN_FACE_EMBEDDINGS, KNOWN_FACE_REG_NOS = db_utils.load_known_embeddings_facenet()
        if KNOWN_FACE_EMBEDDINGS is None:
            KNOWN_FACE_EMBEDDINGS = np.array([])

        return jsonify({'message': f'Face for {name} registered successfully!'}), 201

    except Exception as e:
        print(f"🔴 Error in /api/register-face: {e}")
        return jsonify({'message': 'An internal server error occurred.'}), 500



@app.route('/api/delete-face/<reg_no>', methods=['DELETE'])
def handle_delete_face(reg_no):
    global KNOWN_FACE_EMBEDDINGS, KNOWN_FACE_REG_NOS
    try:
        success = db_utils.delete_face(reg_no)
        if success:
            KNOWN_FACE_EMBEDDINGS, KNOWN_FACE_REG_NOS = db_utils.load_known_embeddings_facenet()
            if KNOWN_FACE_EMBEDDINGS is None:
                KNOWN_FACE_EMBEDDINGS = np.array([])
            return jsonify({'message': f'Face for registration number {reg_no} deleted successfully.'})
        else:
            return jsonify({'message': 'Face not found or could not be deleted.'}), 404
    except Exception as e:
        print(f"🔴 Error in /api/delete-face: {e}")
        return jsonify({'message': 'An internal server error occurred.'}), 500


@app.route('/api/students', methods=['GET'])
def handle_get_all_students():
    try:
        students = db_utils.get_all_students()
        return jsonify(students)
    except Exception as e:
        print(f"🔴 Error in /api/students: {e}")
        return jsonify({'message': 'An internal server error occurred.'}), 500


@app.route('/api/mark-attendance-session', methods=['POST'])
def handle_attendance_session():
    """
    Mark attendance for ALL recognized faces in a single frame.
    (Liveness temporarily disabled so recognition works reliably.)
    """
    if 'image' not in request.files:
        return jsonify({'message': 'No image file found'}), 400

    file = request.files['image']
    session_name = request.form.get('sessionName')

    if not session_name:
        return jsonify({'message': 'Missing session name'}), 400

    try:
        img_bytes = file.read()
        nparr = np.frombuffer(img_bytes, np.uint8)
        img_bgr = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)

        # 🔁 MULTI-FACE: get ALL faces in this frame
        faces_tensor = mtcnn(img_rgb)

        if faces_tensor is None:
            return jsonify({'status': 'no_face', 'message': 'No face detected.'})

        # mtcnn with keep_all=True returns a batch: (N, 3, 160, 160)
        if faces_tensor.ndim == 3:
            faces_tensor = faces_tensor.unsqueeze(0)

        num_faces = faces_tensor.shape[0]

        if len(KNOWN_FACE_EMBEDDINGS) == 0:
            return jsonify({
                'status': 'not_recognized',
                'message': 'No faces enrolled in the system.',
                'totalFaces': int(num_faces),
                'recognized': [],
                'notRecognizedCount': int(num_faces)
            })

        # 🔁 Get embeddings for ALL faces at once
        with torch.no_grad():
            unknown_embeddings = resnet(faces_tensor.to(device)).detach().cpu().numpy()
        # unknown_embeddings: (num_faces, embedding_dim)

        similarities_matrix = cosine_similarity(unknown_embeddings, KNOWN_FACE_EMBEDDINGS)

        recognized_results = []
        not_recognized = 0

        for i in range(num_faces):
            sims = similarities_matrix[i]
            best_match_index = int(np.argmax(sims))
            max_similarity = float(sims[best_match_index])

            if max_similarity > 0.6:  # recognition threshold
                reg_no = KNOWN_FACE_REG_NOS[best_match_index]
                student_name, message = db_utils.log_attendance(reg_no, session_name)

                recognized_results.append({
                    'reg_no': reg_no,
                    'student_name': student_name,
                    'similarity': max_similarity,
                    'message': message
                })
            else:
                not_recognized += 1

        if not recognized_results:
            return jsonify({
                'status': 'not_recognized',
                'message': 'No enrolled faces recognized in this frame.',
                'totalFaces': int(num_faces),
                'recognized': [],
                'notRecognizedCount': int(not_recognized)
            })

        # Build a combined message that still works with your current frontend
        combined_msg_lines = [
            f"{r['student_name'] or r['reg_no']}: {r['message']}"
            for r in recognized_results
        ]
        combined_msg = "\n".join(combined_msg_lines)

        return jsonify({
            'status': 'success',
            'message': combined_msg,
            'totalFaces': int(num_faces),
            'recognized': recognized_results,
            'notRecognizedCount': int(not_recognized)
        })

    except Exception as e:
        print(f"🔴 Error during attendance marking: {e}")
        return jsonify({'message': 'An internal server error occurred.'}), 500

@app.route('/api/sessions', methods=['GET'])
def get_all_sessions_route():
    """Returns all sessions for ManageSessions UI."""
    try:
        sessions = db_utils.get_all_sessions()
        return jsonify(sessions), 200
    except Exception as e:
        print(f"🔴 Error in /api/sessions: {e}")
        return jsonify({'message': 'An internal server error occurred.'}), 500


# 🆕 EVENTS ENDPOINT FOR ADVANCED INFERENCE PIPELINE
@app.route('/api/events', methods=['POST'])
def receive_events():
    """
    Receives real-time events from the inference service (run_inference.py).
    For now, just logs them. Later you can persist to DB.
    """
    data = request.get_json(silent=True) or {}
    events = data.get('events', [])

    if not isinstance(events, list):
        return jsonify({'message': 'Invalid payload: "events" must be a list'}), 400

    for ev in events:
        print("📡 Inference EVENT:", ev)
        # TODO: save to Supabase tables for behavior / alerts

    return jsonify({'status': 'ok', 'received': len(events)}), 200


# --- RUN SERVER ---
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
