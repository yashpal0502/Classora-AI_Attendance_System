import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  XCircle,
  TrendingUp,
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../services/api";
import StudentLayout from "../components/layout/StudentLayout";
import Loader from "../components/common/Loader";

const StudentSubjectDetails = () => {
  const { subjectId } = useParams();
  const navigate = useNavigate();

  const [subject, setSubject] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  const studentData = sessionStorage.getItem("classora_student");
  const student = studentData ? JSON.parse(studentData) : null;

  useEffect(() => {
    if (!student?.student_id) {
      navigate("/student/login", { replace: true });
      return;
    }

    fetchSubjectDetails();
  }, [subjectId]);

  const fetchSubjectDetails = async () => {
    try {
      setLoading(true);

      const [subjectsResponse, attendanceResponse] = await Promise.all([
        api.get(`/students/${student.student_id}/subjects`),
        api.get(`/students/${student.student_id}/attendance`),
      ]);

      const enrolledSubject = subjectsResponse.data.find(
        (record) => Number(record.subject_id) === Number(subjectId),
      );

      if (!enrolledSubject?.subjects) {
        toast.error("Subject not found or you are not enrolled.");
        navigate("/student/dashboard", { replace: true });
        return;
      }

      setSubject(enrolledSubject.subjects);

      const subjectAttendance = attendanceResponse.data
        .filter((record) => Number(record.subject_id) === Number(subjectId))
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      setAttendance(subjectAttendance);
    } catch (error) {
      console.error("Subject details error:", error);
      toast.error("Unable to load subject details.");
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    const total = attendance.length;

    const attended = attendance.filter((record) => record.is_present).length;

    const absent = total - attended;

    const percentage =
      total > 0 ? Number(((attended / total) * 100).toFixed(1)) : 0;

    return { total, attended, absent, percentage };
  }, [attendance]);

  const formatDate = (timestamp) => {
    if (!timestamp) return "Date unavailable";

    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return <Loader text="Loading subject details..." />;
  }

  if (!subject) return null;

  return (
    <StudentLayout>
      <div className="space-y-8">
        {/* Back Navigation */}
        <button
          onClick={() => navigate("/student/dashboard")}
          className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        {/* Subject Header */}
        <div className="rounded-3xl bg-gradient-to-r from-[#635BFF] to-blue-500 p-7 text-white sm:p-10">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white/20 p-4">
              <BookOpen size={32} />
            </div>

            <div>
              <p className="text-sm text-purple-100">Subject Details</p>

              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                {subject.name}
              </h1>

              <p className="mt-2 text-sm text-purple-100">
                Code: {subject.subject_code}
                {subject.section && ` • Section ${subject.section}`}
              </p>
            </div>
          </div>
        </div>

        {/* Attendance Overview */}
        <div>
          <h2 className="mb-5 text-xl font-bold text-slate-900">
            Attendance Overview
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={<CalendarDays size={22} />}
              label="Total Classes"
              value={stats.total}
            />

            <StatCard
              icon={<CheckCircle2 size={22} />}
              label="Present"
              value={stats.attended}
              color="green"
            />

            <StatCard
              icon={<XCircle size={22} />}
              label="Absent"
              value={stats.absent}
              color="red"
            />

            <StatCard
              icon={<TrendingUp size={22} />}
              label="Attendance"
              value={`${stats.percentage}%`}
              color="indigo"
            />
          </div>
        </div>

        {/* Attendance Progress */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">
              Attendance Percentage
            </h3>

            <span className="font-bold text-indigo-600">
              {stats.percentage}%
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{ width: `${stats.percentage}%` }}
            />
          </div>

          <p className="mt-3 text-sm text-slate-500">
            {stats.percentage >= 75
              ? "Your attendance is currently above 75%."
              : "Your attendance is currently below 75%."}
          </p>
        </div>

        {/* Attendance History */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900">
              Attendance History
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your date-wise attendance records.
            </p>
          </div>

          {attendance.length === 0 ? (
            <div className="p-12 text-center">
              <CalendarDays size={35} className="mx-auto mb-4 text-slate-400" />

              <h3 className="font-semibold text-slate-800">
                No attendance records yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Your attendance history will appear here.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {attendance.map((record) => (
                      <tr
                        key={
                          record.attendance_id ??
                          `${record.subject_id}-${record.timestamp}`
                        }
                      >
                        <td className="px-6 py-4 text-sm text-slate-700">
                          {formatDate(record.timestamp)}
                        </td>

                        <td className="px-6 py-4">
                          <AttendanceBadge isPresent={record.is_present} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile View */}
              <div className="space-y-3 p-4 sm:hidden">
                {attendance.map((record) => (
                  <div
                    key={
                      record.attendance_id ??
                      `${record.subject_id}-${record.timestamp}`
                    }
                    className="flex items-center justify-between rounded-xl border border-slate-100 p-4"
                  >
                    <span className="text-sm font-medium text-slate-700">
                      {formatDate(record.timestamp)}
                    </span>

                    <AttendanceBadge isPresent={record.is_present} />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </StudentLayout>
  );
};

// Reusable Statistics Card
const StatCard = ({ icon, label, value, color = "slate" }) => {
  const colorClasses = {
    slate: "bg-slate-100 text-slate-600",
    green: "bg-green-100 text-green-600",
    red: "bg-red-100 text-red-600",
    indigo: "bg-indigo-100 text-indigo-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div
        className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${colorClasses[color]}`}
      >
        {icon}
      </div>

      <p className="text-sm text-slate-500">{label}</p>

      <h3 className="mt-2 text-2xl font-bold text-slate-900">{value}</h3>
    </div>
  );
};

// Reusable Attendance Badge
const AttendanceBadge = ({ isPresent }) => {
  return (
    <span
      className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-semibold ${
        isPresent ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
      }`}
    >
      {isPresent ? "Present" : "Absent"}
    </span>
  );
};

export default StudentSubjectDetails;
