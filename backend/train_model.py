import os
import joblib
import numpy as np
import pandas as pd

from sklearn.model_selection import train_test_split, StratifiedKFold, GridSearchCV
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.feature_selection import VarianceThreshold
from imblearn.over_sampling import SMOTE

from xgboost import XGBClassifier

# ===============================
# 1. Load dataset
# ===============================
data_path = "keypoints_dataset.csv"   # change if different
df = pd.read_csv(data_path)

print("Dataset shape:", df.shape)
print("Missing values:", df.isnull().sum().sum())
print("Columns:", df.columns[:10])

# Features (exclude video_path, frame, label)
X = df.drop(columns=["video_path", "frame", "label"])
y = df["label"]

# Encode labels
label_encoder = LabelEncoder()
y = label_encoder.fit_transform(y)

# ===============================
# 2. Preprocessing
# ===============================
# Remove low-variance features
selector = VarianceThreshold(threshold=0.001)
X = selector.fit_transform(X)
print("Features after variance filter:", X.shape[1])

# Scale features
scaler = StandardScaler()
X = scaler.fit_transform(X)

# ===============================
# 3. Handle imbalance with SMOTE
# ===============================
print("Before SMOTE:", np.bincount(y))
smote = SMOTE(random_state=42, sampling_strategy="auto")
X, y = smote.fit_resample(X, y)
print("After SMOTE:", np.bincount(y))

# ===============================
# 4. Train-test split
# ===============================
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)

# ===============================
# 5. Hyperparameter tuning for XGB
# ===============================
param_grid = {
    "n_estimators": [200, 400],
    "max_depth": [6, 10],
    "learning_rate": [0.01, 0.05, 0.1],
    "subsample": [0.8, 1.0],
    "colsample_bytree": [0.8, 1.0],
}

xgb = XGBClassifier(
    objective="multi:softmax",
    num_class=len(label_encoder.classes_),
    eval_metric="mlogloss",
    n_jobs=-1,
    random_state=42
)

cv = StratifiedKFold(n_splits=3, shuffle=True, random_state=42)
grid = GridSearchCV(
    estimator=xgb,
    param_grid=param_grid,
    scoring="accuracy",
    cv=cv,
    verbose=2,
    n_jobs=-1
)

print("Tuning XGBoost... this may take a while ⏳")
grid.fit(X_train, y_train)

print("Best parameters:", grid.best_params_)
print("Best CV accuracy:", grid.best_score_)

best_model = grid.best_estimator_

# ===============================
# 6. Final evaluation
# ===============================
acc = best_model.score(X_test, y_test)
print(f"Final Test Accuracy: {acc*100:.2f}%")

# ===============================
# 7. Save model & label encoder
# ===============================
os.makedirs("models", exist_ok=True)
joblib.dump(best_model, "models/best_model_xgb.pkl")
joblib.dump(label_encoder, "models/label_encoder.pkl")
joblib.dump(scaler, "models/scaler.pkl")
joblib.dump(selector, "models/feature_selector.pkl")

print("✅ Model, encoder, scaler, selector saved in 'models/'")

import matplotlib.pyplot as plt
import xgboost as xgb
from sklearn.metrics import accuracy_score

# Re-train with eval_set for tracking
best_xgb = xgb.XGBClassifier(
    colsample_bytree=0.8,
    learning_rate=0.1,
    max_depth=10,
    n_estimators=400,
    subsample=0.8,
    random_state=42,
    use_label_encoder=False,
    eval_metric="mlogloss"
)

eval_set = [(X_train, y_train), (X_test, y_test)]
best_xgb.fit(X_train, y_train, eval_set=eval_set, verbose=False)

# Predictions for accuracy tracking
train_preds = best_xgb.predict(X_train)
test_preds = best_xgb.predict(X_test)

train_acc = accuracy_score(y_train, train_preds)
test_acc = accuracy_score(y_test, test_preds)

print(f"Train Accuracy: {train_acc:.4f}")
print(f"Test Accuracy: {test_acc:.4f}")

# Plot logloss curves
results = best_xgb.evals_result()
epochs = len(results['validation_0']['mlogloss'])
x_axis = range(0, epochs)

plt.figure(figsize=(8,6))
plt.plot(x_axis, results['validation_0']['mlogloss'], label='Train LogLoss')
plt.plot(x_axis, results['validation_1']['mlogloss'], label='Test LogLoss')
plt.xlabel('Boosting Rounds')
plt.ylabel('Log Loss')
plt.title('XGBoost Training vs Test Log Loss')
plt.legend()
plt.grid(True)
plt.show()

