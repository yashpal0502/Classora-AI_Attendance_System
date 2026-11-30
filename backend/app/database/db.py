import bcrypt
from app.database.client import supabase


def hash_pass(password):
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def check_pass(password, hashed):
    return bcrypt.checkpw(password.encode(), hashed.encode())


def check_teacher_exists(username):
    response = (
        supabase.table("teachers").select("username").eq("username", username).execute()
    )
    return len(response.data) > 0


def create_teacher(username, password, name):
    return (
        supabase.table("teachers")
        .insert({"username": username, "password": hash_pass(password), "name": name})
        .execute()
        .data
    )


def teacher_login(username, password):
    response = supabase.table("teachers").select("*").eq("username", username).execute()
    if response.data and check_pass(password, response.data[0]["password"]):
        return response.data[0]
    return None


def get_all_students():
    return supabase.table("students").select("*").execute().data


def create_student(name, face_embedding=None, voice_embedding=None):
    return (
        supabase.table("students")
        .insert(
            {
                "name": name,
                "face_embedding": face_embedding,
                "voice_embedding": voice_embedding,
            }
        )
        .execute()
        .data
    )


def create_subject(subject_code, name, section, teacher_id):
    return (
        supabase.table("subjects")
        .insert(
            {
                "subject_code": subject_code,
                "name": name,
                "section": section,
                "teacher_id": teacher_id,
            }
        )
        .execute()
        .data
    )


def get_teacher_subjects(teacher_id):
    subjects = (
        supabase.table("subjects")
        .select("*, subject_students(count), attendance_logs(timestamp)")
        .eq("teacher_id", teacher_id)
        .execute()
        .data
    )
    for subject in subjects:
        subject["total_students"] = (
            subject.get("subject_students", [{}])[0].get("count", 0)
            if subject.get("subject_students")
            else 0
        )
        attendance = subject.get("attendance_logs", [])
        subject["total_classes"] = len(set(row["timestamp"] for row in attendance))
        subject.pop("subject_students", None)
        subject.pop("attendance_logs", None)
    return subjects


def enroll_student_to_subject(student_id, subject_id):
    return (
        supabase.table("subject_students")
        .insert({"student_id": student_id, "subject_id": subject_id})
        .execute()
        .data
    )


def unenroll_student_from_subject(student_id, subject_id):
    return (
        supabase.table("subject_students")
        .delete()
        .eq("student_id", student_id)
        .eq("subject_id", subject_id)
        .execute()
        .data
    )


def get_student_subjects(student_id):
    return (
        supabase.table("subject_students")
        .select("*, subjects(*)")
        .eq("student_id", student_id)
        .execute()
        .data
    )


def get_student_attendance(student_id):
    return (
        supabase.table("attendance_logs")
        .select("*, subjects(*)")
        .eq("student_id", student_id)
        .execute()
        .data
    )


def create_attendance(logs):
    return supabase.table("attendance_logs").insert(logs).execute().data


def get_attendance_for_teacher(teacher_id):
    return (
        supabase.table("attendance_logs")
        .select("*, subjects!inner(*), students(*)")
        .eq("subjects.teacher_id", teacher_id)
        .order("timestamp", desc=True)
        .execute()
        .data
    )
