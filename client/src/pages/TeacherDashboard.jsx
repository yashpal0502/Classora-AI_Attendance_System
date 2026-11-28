import React from "react";
import { useEffect, useState } from "react";

import { BookOpen, Users, ClipboardCheck, CalendarDays } from "lucide-react";

import toast from "react-hot-toast";

import api from "../services/api";
import Loader from "../components/common/Loader";
import StatCard from "../components/common/StatCard";

const TeacherDashboard = () => {
  const [subjects, setSubjects] = useState([]);
  const [attendance, setAttendance] = useState([]);

  const [loading, setLoading] = useState(true);

  const teacherData = sessionStorage.getItem("classora_teacher");

  const teacher = teacherData ? JSON.parse(teacherData) : null;

  useEffect(() => {
    if (!teacher?.id) {
      toast.error("Please login first");
      return;
    }

    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [subjectsResponse, attendanceResponse] = await Promise.all([
        api.get(`/teachers/${teacher.id}/subjects`),
        api.get(`/teachers/${teacher.id}/attendance`),
      ]);

      setSubjects(subjectsResponse.data);
      setAttendance(attendanceResponse.data);
    } catch (error) {
      console.error("Dashboard error:", error);

      toast.error(
        error.response?.data?.detail || "Unable to load dashboard data",
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader text="Loading your dashboard..." fullScreen />;
  }

  const totalSubjects = subjects.length;

  const totalStudents = subjects.reduce(
    (total, subject) => total + (subject.total_students || 0),
    0,
  );

  const totalClasses = subjects.reduce(
    (total, subject) => total + (subject.total_classes || 0),
    0,
  );

  const presentCount = attendance.filter(
    (record) => record.is_present === true,
  ).length;

  const attendancePercentage =
    attendance.length > 0
      ? ((presentCount / attendance.length) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Welcome back, {teacher?.name || "Teacher"}!
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Here's an overview of your classes and attendance activity.
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4 lg:gap-5">
        <StatCard
          title="Total Subjects"
          value={totalSubjects}
          description="Subjects managed by you"
          icon={BookOpen}
        />
        <StatCard
          title="Total Enrollments"
          value={totalStudents}
          description="Sum of enrolled students across subjects"
          icon={Users}
          iconColor="text-sky-600"
          iconBg="bg-sky-50"
        />
        <StatCard
          title="Total Classes"
          value={totalClasses}
          description="Recorded class sessions across subjects"
          icon={CalendarDays}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
        />
        <StatCard
          title="Attendance Rate"
          value={`${attendancePercentage}%`}
          description="Present records / saved records"
          icon={ClipboardCheck}
          iconColor="text-green-600"
          iconBg="bg-green-50"
        />
      </div>

      {/* Subjects Overview */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-900">Your Subjects</h2>

          <p className="text-sm text-slate-500 mt-1">
            Overview of your currently managed subjects.
          </p>
        </div>

        {subjects.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No subjects found. Create your first subject to get started.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-sm text-left">
              <thead className="text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-3 font-medium">Subject</th>
                  <th className="py-3 font-medium">Code</th>
                  <th className="py-3 font-medium">Section</th>
                  <th className="py-3 font-medium">Students</th>
                  <th className="py-3 font-medium">Classes</th>
                </tr>
              </thead>

              <tbody>
                {subjects.map((subject) => (
                  <tr
                    key={subject.id}
                    className="border-b border-slate-50 last:border-0"
                  >
                    <td className="py-4 font-medium text-slate-800">
                      {subject.name}
                    </td>

                    <td className="py-4 text-slate-500">
                      {subject.subject_code}
                    </td>

                    <td className="py-4 text-slate-500">{subject.section}</td>

                    <td className="py-4 text-slate-700">
                      {subject.total_students ?? 0}
                    </td>

                    <td className="py-4 text-slate-700">
                      {subject.total_classes ?? 0}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherDashboard;
