from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
import os
import json
from datetime import datetime
import numpy as np
import cv2
import mediapipe as mp
import tensorflow as tf
import joblib
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input, decode_predictions
from db_connect import professional_actions_collection, sessions_collection
from auth import oauth2_scheme, SECRET_KEY, ALGORITHM
from jose import jwt, JWTError

router = APIRouter()

# ---------------- Global Variables ----------------
model = None
scaler = None
selector = None
label_encoder = None
feedback_data = None
non_badminton_model = None  # Pretrained non-badminton classifier

UPLOAD_DIR = "uploads"
FRAME_SKIP = 5
CONFIDENCE_THRESHOLD = 0.7
NON_BADMINTON_THRESHOLD = 0.5

# ---------------- Load Functions ----------------
def load_model():
    global model, scaler, selector, label_encoder
    if model is not None:
        return model

    base_dir = os.path.dirname(os.path.abspath(__file__))
    model = tf.keras.models.load_model(os.path.join(base_dir, "models/best_model.keras"))
    scaler = {
        "scale": np.load(os.path.join(base_dir, "models/scaler.npy")),
        "mean": np.load(os.path.join(base_dir, "models/mean.npy"))
    }
    selector = joblib.load(os.path.join(base_dir, "models/feature_selector.pkl"))
    label_encoder = joblib.load(os.path.join(base_dir, "models/label_encoder.pkl"))
    print("✅ Model, scaler, selector, and encoder loaded.")
    return model

def load_feedback_data():
    global feedback_data
    if feedback_data is not None:
        return feedback_data

    base_dir = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(base_dir, "feedback.json")) as f:
        feedback_data = json.load(f)
    return feedback_data

def load_non_badminton_model():
    global non_badminton_model
    if non_badminton_model is not None:
        return non_badminton_model

    non_badminton_model = tf.keras.applications.MobileNetV2(weights="imagenet", include_top=True)
    print("✅ Non-badminton pretrained model loaded")
    return non_badminton_model

# ---------------- JWT Helper ----------------
def get_current_user_id(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return user_id
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ---------------- Keypoints Extraction ----------------
def extract_keypoints(video_path: str):
    mp_pose = mp.solutions.pose
    pose_detector = mp_pose.Pose(static_image_mode=False, min_detection_confidence=0.5)
    cap = cv2.VideoCapture(video_path)
    all_keypoints = []

    frame_id = 0
    while True:
        ret, frame = cap.read()
        if not ret:
            break

        if frame_id % FRAME_SKIP == 0:
            img_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results = pose_detector.process(img_rgb)
            keypoints = []
            if results.pose_landmarks:
                for lm in results.pose_landmarks.landmark:
                    keypoints.extend([lm.x, lm.y, lm.z, lm.visibility])
            else:
                keypoints = [0.0] * (33 * 4)
            all_keypoints.append(keypoints)

        frame_id += 1

    cap.release()
    pose_detector.close()
    return np.array(all_keypoints)

# ---------------- Preprocessing & Prediction ----------------
def preprocess_keypoints(keypoints: np.ndarray):
    X = selector.transform(keypoints)
    X = (X - scaler["mean"]) / scaler["scale"]
    return X

def predict_actions_over_time(keypoints: np.ndarray, fps: int, window_size: int = 30, step: int = 15):
    actions = []
    for start in range(0, len(keypoints) - window_size, step):
        segment = keypoints[start:start+window_size]
        X = preprocess_keypoints(segment)
        preds = model.predict(X)
        avg_conf = np.mean(np.max(preds, axis=1))
        pred_labels = np.argmax(preds, axis=1)
        label = label_encoder.inverse_transform([np.bincount(pred_labels).argmax()])[0]

        if avg_conf > CONFIDENCE_THRESHOLD:
            start_time = start / fps
            end_time = (start + window_size) / fps
            actions.append({
                "label": label,
                "confidence": float(avg_conf),
                "start_time": round(start_time, 2),
                "end_time": round(end_time, 2)
            })
    return actions

# ---------------- Professional Comparison ----------------
def analyze_against_pro(action_label: str, keypoints: np.ndarray):
    prof_data = professional_actions_collection.find_one({"action_name": action_label})
    feedback_entry = feedback_data.get(action_label, {})

    if prof_data is None and not feedback_entry:
        return {"message": "No professional data or feedback found for this action."}

    dynamic_feedback = {"general_feedback": "Good form!", "joint_feedback": {}}

    if prof_data and "keypoints" in prof_data:
        prof_keypoints = np.array(prof_data["keypoints"])
        errors = np.mean((prof_keypoints - keypoints[:len(prof_keypoints)]) ** 2, axis=1)
        avg_error = float(np.mean(errors))
        dynamic_feedback["average_error"] = avg_error

    for joint in ["elbow_angle", "knee_angle", "shoulder_angle"]:
        if joint in feedback_entry:
            joint_feedback = {msg: advice for msg, advice in feedback_entry[joint].items()}
            dynamic_feedback["joint_feedback"][joint] = joint_feedback

    dynamic_feedback["general_feedback"] = feedback_entry.get("general_feedback", "Good form!")
    return dynamic_feedback

# ---------------- Non-Badminton Detection ----------------
def is_non_badminton(video_path: str, threshold: float = NON_BADMINTON_THRESHOLD):
    load_non_badminton_model()
    cap = cv2.VideoCapture(video_path)
    mp_pose = mp.solutions.pose
    pose_detector = mp_pose.Pose(static_image_mode=False, min_detection_confidence=0.5)
    frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30

    checked_frames = 0
    non_badminton_votes = 0

    for i in range(0, frame_count, int(fps)):
        ret, frame = cap.read()
        if not ret:
            break

        img = cv2.resize(frame, (224, 224))
        img = preprocess_input(img)
        img = np.expand_dims(img, axis=0)
        preds = non_badminton_model.predict(img)
        decoded = decode_predictions(preds, top=1)[0][0]
        label, conf = decoded[1], decoded[2]

        img_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = pose_detector.process(img_rgb)
        movement_score = 0
        if results.pose_landmarks:
            landmarks = results.pose_landmarks.landmark
            movement_score = np.mean([abs(lm.x - 0.5) + abs(lm.y - 0.5) for lm in landmarks])

        if ("racket" not in label.lower() and conf > 0.5) or movement_score < 0.05:
            non_badminton_votes += 1
        checked_frames += 1

    cap.release()
    pose_detector.close()
    return non_badminton_votes / max(checked_frames, 1) > threshold

# ---------------- API ----------------
@router.post("")
async def analyze_video(video: UploadFile = File(...), user_id: str = Depends(get_current_user_id)):
    try:
        load_non_badminton_model()
        load_model()
        load_feedback_data()

        os.makedirs(UPLOAD_DIR, exist_ok=True)
        video_path = os.path.join(UPLOAD_DIR, video.filename)
        with open(video_path, "wb") as f:
            f.write(await video.read())

        if is_non_badminton(video_path):
            return {"error": "This video does not appear to be related to badminton."}

        keypoints = extract_keypoints(video_path)
        if len(keypoints) == 0:
            return {"error": "No pose detected in the video."}

        fps = int(cv2.VideoCapture(video_path).get(cv2.CAP_PROP_FPS)) or 30
        actions = predict_actions_over_time(keypoints, fps)
        if not actions:
            return {"error": "No clear badminton actions detected."}

        unique_actions = []
        seen_labels = set()
        for action in actions:
            if action["label"] not in seen_labels:
                feedback = analyze_against_pro(action["label"], keypoints)
                action["analysis"] = feedback
                unique_actions.append(action)
                seen_labels.add(action["label"])

        session_doc = {
            "user_id": user_id,
            "video_path": video_path,
            "actions": unique_actions,
            "timestamp": datetime.utcnow()
        }
        sessions_collection.insert_one(session_doc)

        return {"actions": unique_actions}

    except Exception as e:
        print(f"❌ Analysis error: {e}")
        return {"error": str(e)}
