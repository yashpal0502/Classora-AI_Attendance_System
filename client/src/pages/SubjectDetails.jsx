import React from "react";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  BookOpen,
  Users,
  CalendarDays,
  UserPlus,
} from "lucide-react";

import toast from "react-hot-toast";

import api from "../services/api";
import Button from "../components/common/Button";
import Loader from "../components/common/Loader";

import EnrolledStudentsTable from "../components/teacher/EnrolledStudentsTable";
import EnrollStudentModal from "../components/teacher/EnrollStudentModal";

const SubjectDetails = () => {
  const { subjectId } = useParams();
  const navigate = useNavigate();

  const [subject, setSubject] = useState(null);
  const [students, setStudents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const teacherData = sessionStorage.getItem("classora_teacher");

  const teacher = teacherData ? JSON.parse(teacherData) : null;

  useEffect(() => {
    if (!teacher?.teacher_id) {
      toast.error("Please login again");
      navigate("/login");
      return;
    }

    fetchSubjectDetails();
  }, [subjectId]);

  const fetchSubjectDetails = async () => {
    try {
      setLoading(true);

      const [subjectsResponse, studentsResponse] = await Promise.all([
        api.get(`/teachers/${teacher.teacher_id}/subjects`),

        api.get(`/subjects/${subjectId}/students`),
      ]);

      const currentSubject = subjectsResponse.data.find(
        (item) => String(item.subject_id) === String(subjectId),
      );

      if (!currentSubject) {
        toast.error("Subject not found");
        navigate("/teacher/subjects");
        return;
      }

      setSubject(currentSubject);
      setStudents(studentsResponse.data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to load subject details",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollmentSuccess = (newRecord) => {
    setStudents((prev) => [...prev, newRecord]);
  };

  const handleUnenroll = async (studentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this student from the subject?",
    );

    if (!confirmed) return;

    try {
      await api.delete("/enrollments", {
        params: {
          student_id: studentId,
          subject_id: Number(subjectId),
        },
      });

      setStudents((prev) =>
        prev.filter((record) => record.student_id !== studentId),
      );

      toast.success("Student removed successfully");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Unable to remove student");
    }
  };

  if (loading) {
    return <Loader text="Loading subject details..." />;
  }

  if (!subject) return null;

  return (
    <div className="space-y-7">
      {/* Back Navigation */}
      <button
        onClick={() => navigate("/teacher/subjects")}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-[#635BFF]"
      >
        <ArrowLeft size={17} />
        Back to Subjects
      </button>

      {/* Subject Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-indigo-50 text-[#635BFF] rounded-2xl flex items-center justify-center shrink-0">
              <BookOpen size={28} />
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                {subject.name}
              </h1>

              <p className="text-sm text-slate-500 mt-2">
                {subject.subject_code} · Section {subject.section}
              </p>
            </div>
          </div>

          <Button onClick={() => setModalOpen(true)}>
            <UserPlus size={18} />
            Enroll Student
          </Button>
        </div>

        {/* Subject Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-7 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <Users className="text-[#635BFF]" size={22} />

            <div>
              <p className="text-xl font-bold text-slate-900">
                {students.length}
              </p>

              <p className="text-xs text-slate-500">Enrolled Students</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CalendarDays className="text-amber-500" size={22} />

            <div>
              <p className="text-xl font-bold text-slate-900">
                {subject.total_classes ?? 0}
              </p>

              <p className="text-xs text-slate-500">Recorded Classes</p>
            </div>
          </div>
        </div>
      </div>

      {/* Student Table */}
      <EnrolledStudentsTable students={students} onUnenroll={handleUnenroll} />

      {/* Enrollment Modal */}
      <EnrollStudentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        subjectId={Number(subjectId)}
        enrolledStudents={students}
        onSuccess={handleEnrollmentSuccess}
      />
    </div>
  );
};

export default SubjectDetails;
