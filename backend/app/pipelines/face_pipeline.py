import dlib
import numpy as np
import face_recognition_models
from sklearn.svm import SVC
from functools import lru_cache
from app.database.db import get_all_students


@lru_cache(maxsize=1)
def load_dlib_models():
    # Detect loactions of the faces
    detector = dlib.get_frontal_face_detector()
    # Identifies facial landmarks
    shape_predictor = dlib.shape_predictor(
        face_recognition_models.pose_predictor_model_location()
    )
    # Recognize faces
    face_recognizer = dlib.face_recognition_model_v1(
        face_recognition_models.face_recognition_model_location()
    )
    return detector, shape_predictor, face_recognizer


def get_face_embeddings(image_np):
    detector, shape_predictor, face_recognizer = load_dlib_models()
    faces = detector(image_np, 1)
    encodings = []
    for face in faces:
        shape = shape_predictor(image_np, face)
        descriptor = face_recognizer.compute_face_descriptor(image_np, shape, 1)
        encodings.append(np.array(descriptor))
    return encodings


def get_trained_model():
    # X = face embeddings, Y = student IDs
    X, y = [], []
    for student in get_all_students():
        embedding = student.get("face_embedding")
        if embedding:
            X.append(np.array(embedding))
            y.append(student.get("student_id"))
    if not X:
        return None
    clf = SVC(kernel="linear", probability=True, class_weight="balanced")
    try:
        clf.fit(X, y)
    except ValueError:
        return None
    return {"clf": clf, "X": X, "y": y}


def predict_attendance(class_image_np):
    encodings = get_face_embeddings(class_image_np)
    detected_students = {}
    model_data = get_trained_model()
    if not model_data:
        return detected_students, [], len(encodings)
    clf, X_train, y_train = model_data["clf"], model_data["X"], model_data["y"]
    all_students = sorted(set(y_train))
    for encoding in encodings:
        predicted_id = (
            int(clf.predict([encoding])[0])
            if len(all_students) >= 2
            else int(all_students[0])
        )
        student_embedding = X_train[y_train.index(predicted_id)]
        if np.linalg.norm(student_embedding - encoding) <= 0.6:
            detected_students[predicted_id] = True
    return detected_students, all_students, len(encodings)
