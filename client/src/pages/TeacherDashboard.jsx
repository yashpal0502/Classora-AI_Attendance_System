import React from "react";
import { useEffect, useState } from "react";

import {
  BookOpen,
  Users,
  ClipboardCheck,
  CalendarDays,
  Download,
} from "lucide-react";

import toast from "react-hot-toast";

import api from "../services/api";
import Loader from "../components/common/Loader";
import StatCard from "../components/common/StatCard";

const TeacherDashboard = () => {
  const [subjects, setSubjects] = useState([]);
  const [attendance, setAttendance] = useState([]);

  const [loading, setLoading] = useState(true);

  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");

  const teacherData = sessionStorage.getItem("classora_teacher");

  const teacher = teacherData ? JSON.parse(teacherData) : null;

  useEffect(() => {
    if (!teacher?.teacher_id) {
      toast.error("Please login first");
      return;
    }

    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [subjectsResponse, attendanceResponse] = await Promise.all([
        api.get(`/teachers/${teacher.teacher_id}/subjects`),
        api.get(`/teachers/${teacher.teacher_id}/attendance`),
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

  const filteredAttendance = attendance.filter((record) => {
    const subjectMatch =
      selectedSubject === "all" ||
      String(record.subject_id) === selectedSubject;

    const statusMatch =
      selectedStatus === "all" ||
      (selectedStatus === "present" && record.is_present === true) ||
      (selectedStatus === "absent" && record.is_present === false);

    const recordDate = new Date(record.timestamp).toLocaleDateString("en-CA");

    const dateMatch = !selectedDate || recordDate === selectedDate;

    return subjectMatch && statusMatch && dateMatch;
  });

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

  const subjectAnalytics = subjects.map((subject) => {
    const subjectRecords = attendance.filter(
      (record) => String(record.subject_id) === String(subject.subject_id),
    );

    const totalRecords = subjectRecords.length;

    const presentRecords = subjectRecords.filter(
      (record) => record.is_present === true,
    ).length;

    const absentRecords = totalRecords - presentRecords;

    const percentage =
      totalRecords > 0 ? (presentRecords / totalRecords) * 100 : 0;

    return {
      subject_id: subject.subject_id,
      name: subject.name,
      totalRecords,
      presentRecords,
      absentRecords,
      percentage: Number(percentage.toFixed(1)),
    };
  });

  const studentAnalyticsMap = new Map();

  attendance.forEach((record) => {
    const studentId = record.student_id;

    if (!studentAnalyticsMap.has(studentId)) {
      studentAnalyticsMap.set(studentId, {
        student_id: studentId,
        name: record.students?.name || "Unknown Student",
        totalRecords: 0,
        presentRecords: 0,
      });
    }

    const student = studentAnalyticsMap.get(studentId);

    student.totalRecords += 1;

    if (record.is_present === true) {
      student.presentRecords += 1;
    }
  });

  const studentAnalytics = Array.from(studentAnalyticsMap.values()).map(
    (student) => ({
      ...student,
      absentRecords: student.totalRecords - student.presentRecords,

      percentage:
        student.totalRecords > 0
          ? Number(
              ((student.presentRecords / student.totalRecords) * 100).toFixed(
                1,
              ),
            )
          : 0,
    }),
  );

  const handleExportAttendance = () => {
    if (filteredAttendance.length === 0) {
      toast.error("No attendance records available to export");
      return;
    }

    const headers = [
      "Student ID",
      "Student Name",
      "Subject",
      "Subject Code",
      "Section",
      "Date",
      "Time",
      "Status",
    ];

    const rows = filteredAttendance.map((record) => {
      const date = new Date(record.timestamp);

      return [
        record.student_id,
        record.students?.name || "Unknown Student",
        record.subjects?.name || "Unknown Subject",
        record.subjects?.subject_code || "",
        record.subjects?.section || "",
        date.toLocaleDateString("en-IN"),
        date.toLocaleTimeString("en-IN"),
        record.is_present ? "Present" : "Absent",
      ];
    });

    // Escape CSV values safely
    const escapeCSV = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    // BOM helps Excel recognize UTF-8
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `classora-attendance-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    toast.success("Attendance report downloaded");
  };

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
                    key={subject.subject_id}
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

      {/* Subject-wise Analytics */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-900">
            Subject-wise Attendance
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Attendance performance across your subjects.
          </p>
        </div>

        <div className="space-y-6">
          {subjectAnalytics.map((subject) => (
            <div key={subject.subject_id}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    {subject.name}
                  </h3>

                  <p className="text-xs text-slate-500 mt-1">
                    {subject.presentRecords} present · {subject.absentRecords}{" "}
                    absent
                  </p>
                </div>

                <span className="text-sm font-bold text-slate-900">
                  {subject.percentage}%
                </span>
              </div>

              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#635BFF] rounded-full transition-all"
                  style={{
                    width: `${subject.percentage}%`,
                  }}
                />
              </div>

              <p className="text-xs text-slate-400 mt-2">
                {subject.totalRecords} attendance records
              </p>
            </div>
          ))}

          {subjectAnalytics.length === 0 && (
            <p className="text-sm text-slate-500 text-center py-6">
              No subject analytics available.
            </p>
          )}
        </div>
      </div>

      {/* Student-wise Analytics */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-900">
            Student-wise Attendance
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Monitor individual student attendance performance.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">Total Classes</th>
                <th className="px-4 py-3 font-medium">Present</th>
                <th className="px-4 py-3 font-medium">Absent</th>
                <th className="px-4 py-3 font-medium">Attendance</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {studentAnalytics.map((student) => (
                <tr key={student.student_id}>
                  <td className="px-4 py-4 font-medium text-slate-800">
                    {student.name}
                  </td>

                  <td className="px-4 py-4 text-slate-600">
                    {student.totalRecords}
                  </td>

                  <td className="px-4 py-4 text-green-700">
                    {student.presentRecords}
                  </td>

                  <td className="px-4 py-4 text-red-600">
                    {student.absentRecords}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`font-semibold ${
                        student.percentage >= 75
                          ? "text-green-700"
                          : "text-red-600"
                      }`}
                    >
                      {student.percentage}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {studentAnalytics.length === 0 && (
            <p className="text-sm text-slate-500 text-center py-8">
              No student attendance records available.
            </p>
          )}
        </div>
      </div>

      {/* Attendance History */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Attendance History
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Review attendance records across your subjects.
            </p>
          </div>

          <button
            onClick={handleExportAttendance}
            disabled={filteredAttendance.length === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#635BFF] text-white text-sm font-medium hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            <Download size={17} />
            Export CSV
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {/* Subject Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Subject
            </label>

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-200"
            >
              <option value="all">All Subjects</option>

              {subjects.map((subject) => (
                <option
                  key={subject.subject_id}
                  value={String(subject.subject_id)}
                >
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Date
            </label>

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Attendance Status
            </label>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-200"
            >
              <option value="all">All Statuses</option>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <p className="text-sm text-slate-500">
            Showing
            <span className="font-semibold text-slate-800">
              {filteredAttendance.length}
            </span>
            of {attendance.length} records
          </p>

          <button
            onClick={() => {
              setSelectedSubject("all");
              setSelectedDate("");
              setSelectedStatus("all");
            }}
            className="text-sm font-medium text-[#635BFF] hover:underline text-left"
          >
            Clear filters
          </button>
        </div>

        {/* Attendance Table */}
        {filteredAttendance.length === 0 ? (
          <div className="py-12 text-center">
            <ClipboardCheck size={36} className="mx-auto text-slate-300 mb-3" />

            <p className="text-sm font-medium text-slate-700">
              No attendance records found
            </p>

            <p className="text-xs text-slate-400 mt-1">
              Try changing your filters or record some attendance.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-sm text-left">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">Subject</th>
                  <th className="px-4 py-3 font-medium">Date & Time</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredAttendance.map((record, index) => (
                  <tr
                    key={`${record.student_id}-${record.subject_id}-${record.timestamp}-${index}`}
                    className="hover:bg-slate-50 transition"
                  >
                    <td className="px-4 py-4 font-medium text-slate-800">
                      {record.students?.name || "Unknown Student"}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {record.subjects?.name || "Unknown Subject"}
                    </td>

                    <td className="px-4 py-4 text-slate-500">
                      {new Date(record.timestamp).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>

                    <td className="px-4 py-4">
                      {record.is_present ? (
                        <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700">
                          Present
                        </span>
                      ) : (
                        <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700">
                          Absent
                        </span>
                      )}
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
