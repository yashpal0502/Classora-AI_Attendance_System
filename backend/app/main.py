from datetime import datetime
from io import BytesIO
from typing import List
import numpy as np
from PIL import Image
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from app.core.config import FRONTEND_URL
from app.database.client import supabase
from app.database import db
from app.pipelines.face_pipeline import get_face_embeddings, predict_attendance
from app.pipelines.voice_pipeline import get_voice_embedding, process_bulk_audio

from fastapi import FastAPI, HTTPException, UploadFile, File, Form, Depends
from app.core.auth import get_current_user

app = FastAPI(title="Classora API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TeacherRegister(BaseModel):
    username: str
    name: str
    password: str
    confirm_password: str


class TeacherLogin(BaseModel):
    username: str
    password: str


class SubjectCreate(BaseModel):
    subject_code: str
    name: str
    section: str
    teacher_id: int


class Enrollment(BaseModel):
    student_id: int
    subject_id: int


class AttendanceSave(BaseModel):
    logs: list[dict]


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/teachers/register")
def register_teacher(data: TeacherRegister):

    if not data.username or not data.name or not data.password:
        raise HTTPException(400, "All fields are required")

    if db.check_teacher_exists(data.username):
        raise HTTPException(409, "Username already taken")

    if data.password != data.confirm_password:
        raise HTTPException(400, "Passwords do not match")

    teacher = db.create_teacher(data.username, data.password, data.name)[0]

    teacher.pop("password", None)

    return {"message": "Successfully created", "teacher": teacher}


@app.post("/api/teachers/login")
def login_teacher(data: TeacherLogin):

    teacher = db.teacher_login(data.username, data.password)

    if not teacher:
        raise HTTPException(401, "Invalid username and password")

    teacher.pop("password", None)

    return {"teacher": teacher}


@app.get("/api/teachers/profile")
def get_teacher_profile(current_user=Depends(get_current_user)):
    try:
        auth_user_id = str(current_user.id)

        # Check whether the teacher profile already exists
        teacher = db.get_teacher_by_auth_user_id(auth_user_id)

        if teacher:
            return {"teacher": teacher}

        # Get the name from Supabase user metadata
        metadata = getattr(current_user, "user_metadata", None) or {}

        name = metadata.get("name")

        if not name:
            name = (getattr(current_user, "email", None) or "").split("@")[0]

        if not name:
            raise HTTPException(status_code=400, detail="Teacher name is required")

        # Create a new teacher profile
        teacher = db.create_teacher_profile(auth_user_id, name)

        if not teacher:
            raise HTTPException(
                status_code=500, detail="Could not create teacher profile"
            )

        return {"teacher": teacher}

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500, detail="Unable to retrieve teacher profile"
        )


@app.post("/api/students/face-login")
async def student_face_login(photo: UploadFile = File(...)):
    image = np.array(Image.open(BytesIO(await photo.read())).convert("RGB"))
    detected, _, face_count = predict_attendance(image)
    if face_count == 0:
        return {"status": "no_face"}
    if face_count > 1:
        return {"status": "multiple_faces"}
    if not detected:
        return {"status": "unrecognized"}
    sid = int(next(iter(detected)))
    students = db.get_all_students()
    student = next((item for item in students if int(item["student_id"]) == sid), None)
    if student:
        return {
            "status": "recognized",
            "student": {"student_id": student["student_id"], "name": student["name"]},
        }

    return {"status": "unrecognized"}


@app.post("/api/students/register")
async def register_student(
    name: str = Form(...),
    photo: UploadFile = File(...),
    audio: UploadFile | None = File(None),
    current_user=Depends(get_current_user),
):
    if not name.strip():
        raise HTTPException(400, "Please enter your name")
    image = np.array(Image.open(BytesIO(await photo.read())).convert("RGB"))
    encodings = get_face_embeddings(image)
    if not encodings:
        raise HTTPException(400, "Could not capture facial features")
    voice_embedding = get_voice_embedding(await audio.read()) if audio else None
    students = db.create_student(
        name.strip(),
        encodings[0].tolist(),
        voice_embedding,
        auth_user_id=current_user.id,
    )
    if not students:
        raise HTTPException(500, "Profile could not be created")
    student = students[0]

    return {"student": {"student_id": student["student_id"], "name": student["name"]}}


@app.get("/api/students")
def get_students():

    students = db.get_all_students()

    return [
        {"student_id": student["student_id"], "name": student["name"]}
        for student in students
    ]


@app.get("/api/students/{student_id}/subjects")
def student_subjects(student_id: int):
    return db.get_student_subjects(student_id)


@app.get("/api/teachers/{teacher_id}/subjects")
def teacher_subjects(teacher_id: int):
    return db.get_teacher_subjects(teacher_id)


@app.post("/api/subjects")
def add_subject(data: SubjectCreate):
    if not all([data.subject_code, data.name, data.section]):
        raise HTTPException(400, "Please fill all fields")
    return db.create_subject(
        data.subject_code, data.name, data.section, data.teacher_id
    )


def get_enrolled_students_internal(subject_id: int):
    return (
        supabase.table("subject_students")
        .select("*, students(*)")
        .eq("subject_id", subject_id)
        .execute()
        .data
    )


@app.get("/api/subjects/{subject_id}/students")
def enrolled_students(subject_id: int):

    records = get_enrolled_students_internal(subject_id)

    return [
        {
            "student_id": record["student_id"],
            "subject_id": record["subject_id"],
            "students": {
                "student_id": record["students"]["student_id"],
                "name": record["students"]["name"],
            },
        }
        for record in records
    ]


@app.get("/api/students/{student_id}/attendance")
def student_attendance(student_id: int):
    return db.get_student_attendance(student_id)


@app.post("/api/enrollments")
def enroll(data: Enrollment):
    existing = (
        supabase.table("subject_students")
        .select("*")
        .eq("subject_id", data.subject_id)
        .eq("student_id", data.student_id)
        .execute()
        .data
    )
    if existing:
        raise HTTPException(409, "You are already enrolled")
    return db.enroll_student_to_subject(data.student_id, data.subject_id)


@app.delete("/api/enrollments")
def unenroll(student_id: int, subject_id: int):
    return db.unenroll_student_from_subject(student_id, subject_id)


@app.get("/api/subjects/by-code/{subject_code}")
def subject_by_code(subject_code: str):
    rows = (
        supabase.table("subjects")
        .select("subject_id, name, subject_code")
        .eq("subject_code", subject_code)
        .execute()
        .data
    )
    if not rows:
        raise HTTPException(404, "Subject code not found")
    return rows[0]


@app.post("/api/attendance/face-analysis")
async def face_analysis(
    subject_id: int = Form(...), photos: List[UploadFile] = File(...)
):
    detected_ids = {}
    for index, photo in enumerate(photos):
        image = np.array(Image.open(BytesIO(await photo.read())).convert("RGB"))
        detected, _, _ = predict_attendance(image)
        for sid in detected:
            detected_ids.setdefault(int(sid), []).append(f"Photo {index + 1}")
    enrolled = get_enrolled_students_internal(subject_id)
    if not enrolled:
        raise HTTPException(400, "No students enrolled in this course")
    timestamp = datetime.now().strftime("%Y-%m-%dT%H:%M:%S")
    results, logs = [], []
    for node in enrolled:
        student = node["students"]
        sources = detected_ids.get(int(student["student_id"]), [])
        present = len(sources) > 0
        results.append(
            {
                "name": student["name"],
                "id": student["student_id"],
                "source": ", ".join(sources) if present else "-",
                "is_present": present,
            }
        )
        logs.append(
            {
                "student_id": student["student_id"],
                "subject_id": subject_id,
                "timestamp": timestamp,
                "is_present": present,
            }
        )
    return {"results": results, "logs": logs}


@app.post("/api/attendance/voice-analysis")
async def voice_analysis(subject_id: int = Form(...), audio: UploadFile = File(...)):
    enrolled = get_enrolled_students_internal(subject_id)
    if not enrolled:
        raise HTTPException(400, "No students enrolled in this course")
    candidates = {
        node["students"]["student_id"]: node["students"].get("voice_embedding")
        for node in enrolled
        if node["students"].get("voice_embedding")
    }
    if not candidates:
        raise HTTPException(400, "No enrolled students have voice profiles registered")
    detected = process_bulk_audio(await audio.read(), candidates)
    timestamp = datetime.now().strftime("%Y-%m-%dT%H:%M:%S")
    results, logs = [], []
    for node in enrolled:
        student = node["students"]
        score = detected.get(student["student_id"], 0.0)
        present = bool(score > 0)
        results.append(
            {
                "name": student["name"],
                "id": student["student_id"],
                "source": round(float(score), 4) if present else "-",
                "is_present": present,
            }
        )
        logs.append(
            {
                "student_id": student["student_id"],
                "subject_id": subject_id,
                "timestamp": timestamp,
                "is_present": present,
            }
        )
    return {"results": results, "logs": logs}


@app.post("/api/attendance/save")
def save_attendance(data: AttendanceSave):
    if not data.logs:
        raise HTTPException(400, "No attendance records to save")
    return db.create_attendance(data.logs)


@app.get("/api/teachers/{teacher_id}/attendance")
def teacher_attendance(teacher_id: int):
    return db.get_attendance_for_teacher(teacher_id)


@app.get("/api/auth/me")
def get_me(current_user=Depends(get_current_user)):

    metadata = getattr(current_user, "user_metadata", None) or {}

    return {
        "id": str(current_user.id),
        "email": getattr(current_user, "email", None),
        "user_metadata": metadata,
    }
