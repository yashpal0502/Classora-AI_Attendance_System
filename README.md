# Classora – AI-Powered Multimodal Attendance System

Classora is an attendance management system that uses **face recognition and voice recognition** to help teachers record student attendance. It combines AI-based identity recognition with subject management, student enrollment, attendance review, and attendance history.

## Key Features

### AI-Based Attendance

- **Face recognition:** Detects faces in uploaded classroom photos and compares their facial embeddings with registered student profiles.
- **Voice recognition:** Processes an audio recording, identifies non-silent speech segments, and compares voice embeddings with registered student profiles.
- **Multimodal decision support:** Combines face and voice results in the frontend. Results that do not agree are marked for review rather than being automatically treated as confirmed attendance.
- **Attendance review and saving:** Teachers can review the generated results before saving attendance records.

### Teacher Features

- Teacher registration and login.
- Teacher dashboard and subject overview.
- Create and manage subjects.
- View enrolled students.
- Run face-based and voice-based attendance analysis.
- View attendance records.

### Student Features

- Student registration using a face photo, with optional voice sample.
- Face-based student login.
- View enrolled subjects.
- View attendance history and subject-wise attendance percentage.
- Join a subject using its subject code.

## Technology Stack

| Layer             | Technologies                                          |
| ----------------- | ----------------------------------------------------- |
| Frontend          | React, Vite, Tailwind CSS                             |
| UI and routing    | React Router, Lucide React, React Hot Toast, Recharts |
| API communication | Axios                                                 |
| Backend           | Python, FastAPI                                       |
| Database          | Supabase (PostgreSQL)                                 |
| Face recognition  | dlib, face_recognition_models, NumPy, scikit-learn    |
| Voice recognition | Resemblyzer, librosa, NumPy                           |
| Image processing  | Pillow                                                |

## System Architecture

```text
                 ┌─────────────────────────┐
                 │     React Frontend      │
                 │ Teacher & Student UI    │
                 └────────────┬────────────┘
                              │ HTTP / REST API
                              ▼
                 ┌─────────────────────────┐
                 │     FastAPI Backend     │
                 │ Registration, subjects, │
                 │ enrollment, attendance  │
                 └───────┬─────────┬───────┘
                         │         │
                ┌────────▼───┐ ┌───▼──────────┐
                │ Face       │ │ Voice        │
                │ Pipeline   │ │ Pipeline     │
                └────────┬───┘ └───┬──────────┘
                         │         │
                         └────┬────┘
                              ▼
                 ┌─────────────────────────┐
                 │   Supabase Database    │
                 │ Profiles, subjects,    │
                 │ enrollments, attendance│
                 └─────────────────────────┘
```

## How It Works

1. **Student registration:** A student provides their name and a face photo. A voice sample can also be provided. The backend extracts and stores the available biometric embeddings in the student record.
2. **Subject setup:** A teacher registers, creates a subject, and shares its subject code with students.
3. **Enrollment:** Students join the subject using its subject code.
4. **Attendance analysis:**
   - The teacher submits classroom photos for face analysis.
   - The teacher submits an audio recording for voice analysis.
   - The backend compares detected face and voice embeddings with the enrolled students' stored profiles.
5. **Result fusion:** The frontend combines the two modality results. Agreement is marked present or absent; disagreement or a result available from only one modality is marked for review.
6. **Saving attendance:** The teacher reviews the results and saves the attendance logs.
7. **Attendance history:** Teachers and students can view the saved attendance records.

## Project Structure

The supplied project code is organized into two parts:

```text
Classora/
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── auth/
│       │   ├── common/
│       │   ├── landing/
│       │   ├── layout/
│       │   ├── student/
│       │   └── teacher/
│       ├── pages/
│       ├── services/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
│
└── backend/
    └── app/
        ├── core/
        ├── database/
        ├── pipelines/
        └── main.py
```

### Main Backend Modules

- `app/main.py` – FastAPI application and API endpoints.
- `app/database/client.py` – Supabase client initialization.
- `app/database/db.py` – Database operations and teacher credential helpers.
- `app/pipelines/face_pipeline.py` – Face detection, embedding extraction, and face matching.
- `app/pipelines/voice_pipeline.py` – Voice embedding extraction and speaker matching.
- `app/core/config.py` – Environment configuration.

### Main Frontend Modules

- `src/pages/` – Landing, teacher, student, subject, and attendance pages.
- `src/components/` – Reusable UI, authentication, layout, teacher, and student components.
- `src/services/api.js` – Axios API client.
- `src/utils/attendanceFusion.js` – Combines face and voice attendance results.
- `src/utils/studentAttendance.js` – Calculates subject-wise attendance statistics.

## Database Overview

Classora uses Supabase (PostgreSQL). The application code interacts with these main tables:

- **teachers** – Teacher account and profile information.
- **students** – Student profile, face embedding, and optional voice embedding.
- **subjects** – Subject details and the teacher responsible for each subject.
- **subject_students** – Student-to-subject enrollment records.
- **attendance_logs** – Attendance records linked to students and subjects.

The database must be created and configured to match the fields and relationships used by the backend code.

## Setup and Run

### 1. Prerequisites

- Node.js and npm.
- Python and pip.
- A Supabase project.
- Required system/build dependencies for installing `dlib` and its related packages.

### 2. Backend Setup

From the backend project directory, create and activate a virtual environment:

```bash
python -m venv venv
```

Windows:

```bash
venv\Scripts\activate
```

macOS/Linux:

```bash
source venv/bin/activate
```

Install the backend dependencies:

```bash
pip install fastapi uvicorn python-multipart supabase bcrypt python-dotenv numpy Pillow dlib face_recognition_models scikit-learn librosa resemblyzer
```

Create a `.env` file in the backend working directory:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_api_key
FRONTEND_URL=your_frontend_url
```

Run the API from the directory that contains the `app` package:

```bash
uvicorn app.main:app --reload
```

The backend will be available at:

```text
http://localhost:8000
```

FastAPI interactive API documentation:

```text
http://localhost:8000/docs
```

Health check:

```text
http://localhost:8000/api/health
```

### 3. Frontend Setup

From the frontend project directory, install the project dependencies and start the Vite development server:

```bash
npm install
npm run dev
```

The frontend API client uses this environment variable when provided; otherwise, it defaults to the local backend URL:

```env
VITE_API_URL=http://localhost:8000/api
```

Place the variable in the frontend's `.env` file. Ensure the frontend development server URL matches the backend's configured `FRONTEND_URL`.

## Important API Endpoints

| Method | Endpoint                                | Purpose                                                 |
| ------ | --------------------------------------- | ------------------------------------------------------- |
| GET    | `/api/health`                           | Backend health check                                    |
| POST   | `/api/teachers/register`                | Teacher registration                                    |
| POST   | `/api/teachers/login`                   | Teacher login                                           |
| POST   | `/api/students/register`                | Student registration with face photo and optional audio |
| POST   | `/api/students/face-login`              | Student face login                                      |
| GET    | `/api/students`                         | List student profiles                                   |
| GET    | `/api/teachers/{teacher_id}/subjects`   | Get teacher subjects                                    |
| POST   | `/api/subjects`                         | Create a subject                                        |
| GET    | `/api/subjects/{subject_id}/students`   | Get enrolled students                                   |
| POST   | `/api/enrollments`                      | Enroll a student                                        |
| DELETE | `/api/enrollments`                      | Remove a student enrollment                             |
| POST   | `/api/attendance/face-analysis`         | Analyze classroom photos                                |
| POST   | `/api/attendance/voice-analysis`        | Analyze classroom audio                                 |
| POST   | `/api/attendance/save`                  | Save attendance logs                                    |
| GET    | `/api/students/{student_id}/attendance` | Get student attendance                                  |
| GET    | `/api/teachers/{teacher_id}/attendance` | Get teacher attendance records                          |

## Notes and Limitations

- Face and voice recognition depend on the quality of the captured images/audio and the registered biometric samples.
- Recognition thresholds are configured in the pipeline code and should be validated against representative real-world data before deployment.
- Voice processing splits audio into non-silent segments; this is not a full speaker-diarization system.
- The current implementation stores one face embedding per student and an optional voice embedding.
- Multimodal fusion is a decision-support step: results requiring review should be checked by the teacher before saving.
- The supplied code uses teacher username/password authentication and student face login. Authentication and authorization should be reviewed and strengthened before production deployment.
- Biometric data is sensitive. Obtain informed consent, restrict access, secure storage and transport, and define retention/deletion policies before using the system with real students.

## Future Scope

Potential improvements include multi-sample biometric enrollment, calibrated recognition thresholds, stronger authentication and role-based access control, improved audio speaker separation, session-based attendance, model evaluation, and deployment monitoring.

---

**Classora** — Smarter attendance through multimodal AI.
