import React from "react";
import { Toaster } from "react-hot-toast";
import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import RoleSelectionPage from "./pages/RoleSelectionPage";
import TeacherLoginPage from "./pages/TeacherLoginPage";
import TeacherRegisterPage from "./pages/TeacherRegisterPage";
import StudentLoginPage from "./pages/StudentLoginPage";
import StudentRegisterPage from "./pages/StudentRegisterPage";
import TeacherLayout from "./components/layout/TeacherLayout";
import TeacherDashboard from "./pages/TeacherDashboard";
import TeacherSubjects from "./pages/TeacherSubjects";
import SubjectDetails from "./pages/SubjectDetails";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherAttendance from "./pages/TeacherAttendance";
import StudentProtectedRoute from "./components/auth/StudentProtectedRoute";
import StudentSubjectDetails from "./pages/StudentSubjectDetails";

const App = () => {
  return (
    <>
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          duration: 3000,

          style: {
            background: "#ffffff",
            color: "#172033",
            border: "1px solid #e8eaf2",
            borderRadius: "12px",
            padding: "14px 16px",
            fontSize: "14px",
          },

          success: {
            iconTheme: {
              primary: "#16a34a",
              secondary: "#ffffff",
            },
          },

          error: {
            iconTheme: {
              primary: "#ef4444",
              secondary: "#ffffff",
            },
          },
        }}
      />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<RoleSelectionPage />} />
        <Route path="/register" element={<RoleSelectionPage />} />
        <Route path="/teacher/login" element={<TeacherLoginPage />} />
        <Route path="/teacher/register" element={<TeacherRegisterPage />} />
        <Route path="/student/login" element={<StudentLoginPage />} />
        <Route path="/student/register" element={<StudentRegisterPage />} />

        <Route element={<TeacherLayout />}>
          <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
          <Route path="/teacher/subjects" element={<TeacherSubjects />} />
          <Route
            path="/teacher/subjects/:subjectId"
            element={<SubjectDetails />}
          />
          <Route path="/teacher/attendance" element={<TeacherAttendance />} />
        </Route>

        <Route element={<StudentProtectedRoute />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route
            path="/student/subjects/:subjectId"
            element={<StudentSubjectDetails />}
          />
        </Route>
      </Routes>
    </>
  );
};

export default App;
