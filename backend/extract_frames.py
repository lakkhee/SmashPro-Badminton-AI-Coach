import os
import cv2
import mediapipe as mp
import pandas as pd
from tqdm import tqdm

# -------------------- CONFIG --------------------
DATASET_DIR = r"C:\Users\Dell\Downloads\backend\dataset"  # folder with subfolders per class
OUTPUT_CSV = r"C:\Users\Dell\Downloads\backend\keypoints_dataset.csv"

FRAME_SKIP = 5  # Process every 5th frame to reduce data
USE_POSE = True  # True: pose, False: hands only
# ------------------------------------------------

mp_pose = mp.solutions.pose
mp_hands = mp.solutions.hands

all_rows = []

# Walk through all subfolders/videos
for root, dirs, files in os.walk(DATASET_DIR):
    for file in files:
        if file.lower().endswith((".mp4", ".avi", ".mov", ".mkv")):
            video_path = os.path.join(root, file)
            class_label = os.path.basename(root)  # subfolder name as label
            
            cap = cv2.VideoCapture(video_path)
            frame_id = 0

            if USE_POSE:
                detector = mp_pose.Pose(static_image_mode=False, min_detection_confidence=0.5)
            else:
                detector = mp_hands.Hands(static_image_mode=False, max_num_hands=2, min_detection_confidence=0.5)

            pbar = tqdm(total=int(cap.get(cv2.CAP_PROP_FRAME_COUNT)), desc=file)
            while True:
                ret, frame = cap.read()
                if not ret:
                    break

                if frame_id % FRAME_SKIP == 0:
                    img_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                    results = detector.process(img_rgb)

                    keypoints = []
                    if USE_POSE and results.pose_landmarks:
                        for lm in results.pose_landmarks.landmark:
                            keypoints.extend([lm.x, lm.y, lm.z, lm.visibility])
                    elif not USE_POSE and results.multi_hand_landmarks:
                        for hand_landmarks in results.multi_hand_landmarks:
                            for lm in hand_landmarks.landmark:
                                keypoints.extend([lm.x, lm.y, lm.z])

                    # Only save if keypoints detected
                    if keypoints:
                        all_rows.append([video_path, frame_id, class_label] + keypoints)

                frame_id += 1
                pbar.update(1)

            cap.release()
            detector.close()
            pbar.close()

# Save all keypoints to CSV
columns = ['video_path', 'frame', 'label'] + [f'kp{i}' for i in range(len(all_rows[0])-3)]
df = pd.DataFrame(all_rows, columns=columns)
df.to_csv(OUTPUT_CSV, index=False)
print(f"✅ Keypoints CSV saved to {OUTPUT_CSV}")
