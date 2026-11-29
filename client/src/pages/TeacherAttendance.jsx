import React, { useEffect, useState } from "react";

import {
  ClipboardCheck,
  Users,
  UserCheck,
  UserX,
  TrendingUp,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import toast from "react-hot-toast";

import api from "../services/api";
import Loader from "../components/common/Loader";

const TeacherAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  const teacherData = sessionStorage.getItem("classora_teacher");
  const teacher = teacherData ? JSON.parse(teacherData) : null;

  useEffect(() => {
    if (!teacher?.teacher_id) {
      toast.error("Please login again");
      setLoading(false);
      return;
    }

    fetchAttendance();
  }, []);

  // Fetch attendance records
  const fetchAttendance = async () => {
    try {
      setLoading(true);

      const response = await api.get(
        `/teachers/${teacher.teacher_id}/attendance`,
      );

      setAttendance(response.data || []);
    } catch (error) {
      console.error("Attendance error:", error);

      toast.error(
        error.response?.data?.detail || "Unable to load attendance records",
      );
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const totalRecords = attendance.length;

  const presentCount = attendance.filter(
    (record) => record.is_present === true,
  ).length;

  const absentCount = attendance.filter(
    (record) => record.is_present === false,
  ).length;

  const attendancePercentage =
    totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(1) : "0.0";

  const uniqueStudents = new Set(attendance.map((record) => record.student_id))
    .size;

  const statistics = [
    {
      title: "Total Records",
      value: totalRecords,
      description: "Saved attendance records",
      icon: ClipboardCheck,
      iconColor: "text-indigo-600",
      iconBg: "bg-indigo-50",
    },
    {
      title: "Present",
      value: presentCount,
      description: "Students marked present",
      icon: UserCheck,
      iconColor: "text-green-600",
      iconBg: "bg-green-50",
    },
    {
      title: "Absent",
      value: absentCount,
      description: "Students marked absent",
      icon: UserX,
      iconColor: "text-red-600",
      iconBg: "bg-red-50",
    },
    {
      title: "Attendance Rate",
      value: `${attendancePercentage}%`,
      description: "Present records / total records",
      icon: TrendingUp,
      iconColor: "text-sky-600",
      iconBg: "bg-sky-50",
    },
  ];

  const dailyAttendanceMap = new Map();

  attendance.forEach((record) => {
    const date = new Date(record.timestamp);

    if (Number.isNaN(date.getTime())) return;

    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    if (!dailyAttendanceMap.has(dateKey)) {
      dailyAttendanceMap.set(dateKey, {
        date: dateKey,
        total: 0,
        present: 0,
      });
    }

    const day = dailyAttendanceMap.get(dateKey);

    day.total += 1;

    if (record.is_present === true) {
      day.present += 1;
    }
  });

  const trendData = Array.from(dailyAttendanceMap.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => ({
      ...day,
      percentage:
        day.total > 0
          ? Number(((day.present / day.total) * 100).toFixed(1))
          : 0,
      label: new Date(`${day.date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
    }));

  const subjectMap = new Map();

  attendance.forEach((record) => {
    const subjectId = record.subject_id;

    if (!subjectMap.has(subjectId)) {
      subjectMap.set(subjectId, {
        subject: record.subjects?.name || `Subject ${subjectId}`,
        total: 0,
        present: 0,
      });
    }

    const subject = subjectMap.get(subjectId);

    subject.total += 1;

    if (record.is_present === true) {
      subject.present += 1;
    }
  });

  const subjectData = Array.from(subjectMap.values()).map((subject) => ({
    subject: subject.subject,
    percentage:
      subject.total > 0
        ? Number(((subject.present / subject.total) * 100).toFixed(1))
        : 0,
    total: subject.total,
    present: subject.present,
    absent: subject.total - subject.present,
  }));

  const studentMap = new Map();

  attendance.forEach((record) => {
    const studentId = record.student_id;

    if (!studentMap.has(studentId)) {
      studentMap.set(studentId, {
        studentId,
        name: record.students?.name || `Student ${studentId}`,
        total: 0,
        present: 0,
      });
    }

    const student = studentMap.get(studentId);

    student.total += 1;

    if (record.is_present === true) {
      student.present += 1;
    }
  });

  const studentData = Array.from(studentMap.values())
    .map((student) => ({
      ...student,
      absent: student.total - student.present,
      percentage:
        student.total > 0
          ? Number(((student.present / student.total) * 100).toFixed(1))
          : 0,
    }))
    .sort((a, b) => a.percentage - b.percentage);

  if (loading) {
    return <Loader text="Loading attendance analytics..." fullScreen />;
  }
  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Attendance Analytics
        </h1>

        <p className="text-sm text-slate-500 mt-2">
          Monitor attendance patterns and student participation.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4 lg:gap-5">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.iconBg}`}
                >
                  <Icon size={23} className={stat.iconColor} />
                </div>
              </div>

              <h2 className="text-3xl font-bold text-slate-900 mt-4">
                {stat.value}
              </h2>

              <p className="text-xs text-slate-400 mt-2">{stat.description}</p>
            </div>
          );
        })}
      </div>

      {/* Attendance Overview */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">
          Attendance Overview
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Summary of your attendance activity.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6">
          <div className="p-5 bg-slate-50 rounded-xl">
            <p className="text-sm text-slate-500">Unique Students</p>

            <p className="text-2xl font-bold text-slate-900 mt-2">
              {uniqueStudents}
            </p>
          </div>

          <div className="p-5 bg-slate-50 rounded-xl">
            <p className="text-sm text-slate-500">Total Attendance Records</p>

            <p className="text-2xl font-bold text-slate-900 mt-2">
              {totalRecords}
            </p>
          </div>
        </div>
      </div>

      {/* Attendance Trend Chart */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-900">
            Attendance Trends
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Daily attendance percentage over time.
          </p>
        </div>

        {trendData.length === 0 ? (
          <div className="h-72 flex items-center justify-center">
            <p className="text-sm text-slate-400">
              No attendance data available yet.
            </p>
          </div>
        ) : (
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trendData}
                margin={{
                  top: 10,
                  right: 20,
                  left: 0,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />

                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  formatter={(value) => [`${value}%`, "Attendance"]}
                  labelFormatter={(label) => `Date: ${label}`}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "13px",
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="percentage"
                  name="Attendance"
                  stroke="#635BFF"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#635BFF",
                    strokeWidth: 2,
                    stroke: "#ffffff",
                  }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800">
            Subject-wise Attendance
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Compare attendance percentages across your subjects.
          </p>
        </div>

        {subjectData.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-gray-500">
            No subject attendance data available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart
              data={subjectData}
              margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="subject" tick={{ fontSize: 12 }} interval={0} />

              <YAxis domain={[0, 100]} tickFormatter={(value) => `${value}%`} />

              <Tooltip
                formatter={(value, name) => [
                  `${value}%`,
                  name === "percentage" ? "Attendance" : name,
                ]}
              />

              <Bar
                dataKey="percentage"
                name="Attendance"
                fill="#6366f1"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800">
            Student-wise Attendance
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Identify students who may need attendance improvement.
          </p>
        </div>

        {studentData.length === 0 ? (
          <div className="flex h-72 items-center justify-center text-gray-500">
            No student attendance data available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart
              data={studentData}
              layout="vertical"
              margin={{ top: 5, right: 25, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                type="number"
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />

              <YAxis
                type="category"
                dataKey="name"
                width={120}
                tick={{ fontSize: 12 }}
              />

              <Tooltip formatter={(value) => [`${value}%`, "Attendance"]} />

              <Bar
                dataKey="percentage"
                name="Attendance"
                fill="#6366f1"
                radius={[0, 6, 6, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <h3 className="font-semibold text-amber-900">
          Students with Low Attendance
        </h3>

        <p className="mt-1 text-sm text-amber-700">
          Students whose attendance is below 75%.
        </p>

        {studentData.filter((student) => student.percentage < 75).length ===
        0 ? (
          <p className="mt-4 text-sm text-green-700">
            All students currently have attendance of at least 75%.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {studentData
              .filter((student) => student.percentage < 75)
              .map((student) => (
                <div
                  key={student.studentId}
                  className="flex items-center justify-between rounded-lg bg-white p-3"
                >
                  <span className="text-sm font-medium text-gray-800">
                    {student.name}
                  </span>

                  <span className="text-sm font-semibold text-red-600">
                    {student.percentage}%
                  </span>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherAttendance;
