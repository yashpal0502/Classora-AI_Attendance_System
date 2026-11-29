import React from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { BookOpen, Plus, GraduationCap } from "lucide-react";

import toast from "react-hot-toast";

import api from "../services/api";

import StudentLayout from "../components/layout/StudentLayout";
import StudentSubjectCard from "../components/student/StudentSubjectCard";

import Loader from "../components/common/Loader";
import Button from "../components/common/Button";

import { calculateStudentAttendance } from "../utils/studentAttendance";

import StudentEnrollModal from "../components/student/StudentEnrollModal";
import StudentQuickEnroll from "../components/student/StudentQuickEnroll";

const StudentDashboard = () => {
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [showEnrollModal, setShowEnrollModal] = useState(false);

  const [loading, setLoading] = useState(true);

  const studentData = sessionStorage.getItem("classora_student");

  const student = studentData ? JSON.parse(studentData) : null;

  useEffect(() => {
    if (!student?.student_id) {
      toast.error("Please login again");
      navigate("/student/login");
      return;
    }

    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [subjectsResponse, attendanceResponse] = await Promise.all([
        api.get(`/students/${student.student_id}/subjects`),

        api.get(`/students/${student.student_id}/attendance`),
      ]);

      setSubjects(subjectsResponse.data);
      setAttendance(attendanceResponse.data);
    } catch (error) {
      console.error(error);

      toast.error("Unable to load student dashboard");
    } finally {
      setLoading(false);
    }
  };

  const attendanceStats = calculateStudentAttendance(attendance);

  const handleUnenroll = async (subjectId) => {
    const confirmed = window.confirm(
      "Are you sure you want to unenroll from this subject?",
    );

    if (!confirmed) return;

    try {
      await api.delete("/enrollments", {
        params: {
          student_id: student.student_id,
          subject_id: subjectId,
        },
      });

      toast.success("Successfully unenrolled");

      await fetchDashboardData();
    } catch (error) {
      console.error("Unenrollment failed:", error);

      alert(error.response?.data?.detail || "Could not unenroll from subject.");
    }
  };

  if (loading) {
    return <Loader text="Loading your dashboard..." />;
  }

  return (
    <StudentLayout>
      <StudentQuickEnroll
        studentId={student.student_id}
        enrolledSubjects={subjects}
        onSuccess={fetchDashboardData}
      />
      <div className="space-y-8">
        {/* Welcome */}
        <div className="rounded-3xl bg-gradient-to-r from-[#635BFF] to-blue-500 p-7 text-white sm:p-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-purple-100">Student Dashboard</p>

              <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                Welcome, {student?.name}!
              </h1>

              <p className="mt-3 text-sm text-purple-100">
                Keep track of your enrolled subjects and attendance.
              </p>
            </div>

            <GraduationCap size={65} className="text-white/80" />
          </div>
        </div>

        {/* Subjects Heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Your Enrolled Subjects
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Manage your subjects and monitor attendance.
            </p>
          </div>

          <Button onClick={() => setShowEnrollModal(true)}>
            <Plus size={18} />
            Enroll in Subject
          </Button>
        </div>

        {/* Subject Cards */}
        {subjects.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <BookOpen size={35} className="mx-auto mb-4 text-slate-400" />

            <h3 className="font-semibold text-slate-800">
              No enrolled subjects
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Enter a subject code provided by your teacher to enroll.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {subjects.map((record) => {
              const subject = record.subjects;

              const stats = attendanceStats[subject.subject_id] || {
                total: 0,
                attended: 0,
                percentage: 0,
              };

              return (
                <StudentSubjectCard
                  key={record.subject_id}
                  subject={subject}
                  stats={stats}
                  onUnenroll={() => handleUnenroll(subject.subject_id)}
                  onViewDetails={() =>
                    navigate(`/student/subjects/${subject.subject_id}`)
                  }
                />
              );
            })}
          </div>
        )}

        {/* Enrollment Modal */}
        {showEnrollModal && (
          <StudentEnrollModal
            studentId={student.student_id}
            onClose={() => setShowEnrollModal(false)}
            onSuccess={fetchDashboardData}
          />
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentDashboard;
