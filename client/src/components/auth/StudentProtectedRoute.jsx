import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const StudentProtectedRoute = () => {
  const studentData = sessionStorage.getItem("classora_student");

  if (!studentData) {
    return <Navigate to="/student/login" replace />;
  }

  try {
    const student = JSON.parse(studentData);

    if (!student?.student_id) {
      sessionStorage.removeItem("classora_student");
      return <Navigate to="/student/login" replace />;
    }
  } catch {
    sessionStorage.removeItem("classora_student");
    return <Navigate to="/student/login" replace />;
  }

  return <Outlet />;
};

export default StudentProtectedRoute;
