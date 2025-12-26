import cv2
import mediapipe as mp
import numpy as np
from pymongo import MongoClient
import joblib
from collections import deque

# Load trained model
model = joblib.load("best_memory_efficient_model.pkl")

# MongoDB setup
client = MongoClient("mongodb://localhost:27017/")
db = client["badminton_app"]
actions_collection = db["professional_actions"]

# MediaPipe Pose setup
mp_pose = mp.solutions.pose
pose = mp_pose.Pose(static_image_mode=False, min_detection_confidence=0.5)

# Video input
video_path = "user_video.mp4"
cap = cv2.VideoCapture(video_path)
fps = cap.get(cv2.CAP_PROP_FPS)

# Segment parameters
segment_size = 10        # Number of frames per segment
stride = 5               # Overlap: number of frames to slide window
frame_buffer = deque(maxlen=segment_size)

results_list = []

def extract_keypoints(landmarks):
    keypoints = []
    for lm in landmarks.landmark:
        keypoints.extend([lm.x, lm.y])
    return keypoints

def generate_feedback(predicted_action):
    action_doc = actions_collection.find_one({"action_name": predicted_action})
    return action_doc.get("feedback", {}) if action_doc else {}

# Process video
while True:
    ret, frame = cap.read()
    if not ret:
        break

    frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    result = pose.process(frame_rgb)

    if result.pose_landmarks:
        keypoints = extract_keypoints(result.pose_landmarks)
        frame_buffer.append(keypoints)

    # If buffer is full, predict action
    if len(frame_buffer) == segment_size:
        segment_input = np.mean(np.array(frame_buffer), axis=0).reshape(1, -1)
        predicted_action = model.predict(segment_input)[0]

        feedback = generate_feedback(predicted_action)

        results_list.append({
            "predicted_action": predicted_action,
            "feedback": feedback
        })

        # Slide window by stride
        for _ in range(stride):
            if frame_buffer:
                frame_buffer.popleft()

cap.release()
pose.close()

# Display all results
for i, res in enumerate(results_list):
    print(f"Segment {i+1}: {res['predicted_action']}")
    for joint, advice in res['feedback'].items():
        print(f"  {joint}: {advice}")
    print("-" * 40)
