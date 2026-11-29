import React, { useEffect, useMemo, useState } from "react";

import {
  ClipboardCheck,
  UserCheck,
  UserX,
  TrendingUp,
  Users,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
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
  const [subjects, setSubjects] = useState([]);
  const [enrolledStudents, setEnrolledStudents] = useState([]);

  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [loading, setLoading] = useState(true);
  const [studentsLoading, setStudentsLoading] = useState(false);

  const teacherData = sessionStorage.getItem("classora_teacher");
  const teacher = teacherData ? JSON.parse(teacherData) : null;

  // Fetch subjects and attendance
  useEffect(() => {
    if (!teacher?.teacher_id) {
      toast.error("Please login again");
      setLoading(false);
      return;
    }

    const fetchInitialData = async () => {
      try {
        setLoading(true);

        const [subjectResponse, attendanceResponse] = await Promise.all([
          api.get(`/teachers/${teacher.teacher_id}/subjects`),
          api.get(`/teachers/${teacher.teacher_id}/attendance`),
        ]);

        const subjectList = subjectResponse.data || [];

        setSubjects(subjectList);
        setAttendance(attendanceResponse.data || []);

        if (subjectList.length > 0) {
          setSelectedSubjectId(String(subjectList[0].subject_id));
        }
      } catch (error) {
        console.error("Attendance error:", error);

        toast.error(
          error.response?.data?.detail || "Unable to load attendance analytics",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // Fetch enrolled students whenever subject changes
  useEffect(() => {
    if (!selectedSubjectId) {
      setEnrolledStudents([]);
      return;
    }

    let isActive = true;

    const fetchEnrolledStudents = async () => {
      try {
        setStudentsLoading(true);

        const response = await api.get(
          `/subjects/${selectedSubjectId}/students`,
        );

        if (isActive) {
          setEnrolledStudents(response.data || []);
        }
      } catch (error) {
        console.error("Student fetch error:", error);

        if (isActive) {
          setEnrolledStudents([]);
          toast.error("Unable to load enrolled students");
        }
      } finally {
        if (isActive) {
          setStudentsLoading(false);
        }
      }
    };

    fetchEnrolledStudents();

    return () => {
      isActive = false;
    };
  }, [selectedSubjectId]);

  // Filter attendance for selected subject
  const subjectAttendance = useMemo(() => {
    return attendance.filter(
      (record) => String(record.subject_id) === String(selectedSubjectId),
    );
  }, [attendance, selectedSubjectId]);

  // Calculate subject statistics
  const totalRecords = subjectAttendance.length;

  const presentCount = subjectAttendance.filter(
    (record) => record.is_present === true,
  ).length;

  const absentCount = subjectAttendance.filter(
    (record) => record.is_present === false,
  ).length;

  const attendancePercentage =
    totalRecords > 0 ? ((presentCount / totalRecords) * 100).toFixed(1) : "0.0";

  const selectedSubject = subjects.find(
    (subject) => String(subject.subject_id) === String(selectedSubjectId),
  );

  // Build student-wise attendance data
  const studentData = useMemo(() => {
    const studentMap = new Map();

    // Initialize all enrolled students.
    // This also includes students with no attendance records.
    enrolledStudents.forEach((record) => {
      const student = record.students;

      const studentId = record.student_id;

      studentMap.set(String(studentId), {
        studentId,
        name: student?.name || `Student ${studentId}`,
        total: 0,
        present: 0,
      });
    });

    // Add attendance records
    subjectAttendance.forEach((record) => {
      const key = String(record.student_id);

      if (!studentMap.has(key)) {
        studentMap.set(key, {
          studentId: record.student_id,
          name: record.students?.name || `Student ${record.student_id}`,
          total: 0,
          present: 0,
        });
      }

      const student = studentMap.get(key);

      student.total += 1;

      if (record.is_present === true) {
        student.present += 1;
      }
    });

    return Array.from(studentMap.values())
      .map((student) => {
        const absent = student.total - student.present;

        return {
          ...student,
          absent,
          percentage:
            student.total > 0
              ? Number(((student.present / student.total) * 100).toFixed(1))
              : 0,
        };
      })
      .sort((a, b) => a.percentage - b.percentage);
  }, [enrolledStudents, subjectAttendance]);

  // Daily attendance trend
  const trendData = useMemo(() => {
    const dailyMap = new Map();

    subjectAttendance.forEach((record) => {
      const date = new Date(record.timestamp);

      if (Number.isNaN(date.getTime())) return;

      const dateKey = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      if (!dailyMap.has(dateKey)) {
        dailyMap.set(dateKey, {
          date: dateKey,
          total: 0,
          present: 0,
        });
      }

      const day = dailyMap.get(dateKey);

      day.total += 1;

      if (record.is_present === true) {
        day.present += 1;
      }
    });

    return Array.from(dailyMap.values())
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
  }, [subjectAttendance]);

  // Statistics cards
  const statistics = [
    {
      title: "Enrolled Students",
      value: enrolledStudents.length,
      description: "Students in this subject",
      icon: Users,
      iconColor: "text-indigo-600",
      iconBg: "bg-indigo-50",
    },
    {
      title: "Present Records",
      value: presentCount,
      description: "Records marked present",
      icon: UserCheck,
      iconColor: "text-green-600",
      iconBg: "bg-green-50",
    },
    {
      title: "Absent Records",
      value: absentCount,
      description: "Records marked absent",
      icon: UserX,
      iconColor: "text-red-600",
      iconBg: "bg-red-50",
    },
    {
      title: "Attendance Rate",
      value: `${attendancePercentage}%`,
      description: "Present / total records",
      icon: TrendingUp,
      iconColor: "text-sky-600",
      iconBg: "bg-sky-50",
    },
  ];

  if (loading) {
    return <Loader text="Loading attendance analytics..." fullScreen />;
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Attendance Analytics
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Monitor attendance patterns and student participation.
        </p>
      </div>

      {/* Subject Selector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label
          htmlFor="subject"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Select Subject
        </label>

        <select
          id="subject"
          value={selectedSubjectId}
          onChange={(e) => setSelectedSubjectId(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:max-w-md"
        >
          <option value="">Select a subject</option>

          {subjects.map((subject) => (
            <option key={subject.subject_id} value={subject.subject_id}>
              {subject.name} ({subject.subject_code})
              {subject.section ? ` - ${subject.section}` : ""}
            </option>
          ))}
        </select>

        {selectedSubject && (
          <p className="mt-3 text-xs text-slate-500">
            Showing analytics for{" "}
            <span className="font-semibold text-indigo-600">
              {selectedSubject.name}
            </span>
          </p>
        )}
      </div>

      {!selectedSubjectId ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <ClipboardCheck size={40} className="mx-auto text-slate-300" />

          <h2 className="mt-4 font-semibold text-slate-800">
            No subjects available
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Add a subject to start managing attendance.
          </p>
        </div>
      ) : (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
            {statistics.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                      {stat.title}
                    </p>

                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.iconBg}`}
                    >
                      <Icon size={23} className={stat.iconColor} />
                    </div>
                  </div>

                  <h2 className="mt-4 text-3xl font-bold text-slate-900">
                    {stat.value}
                  </h2>

                  <p className="mt-2 text-xs text-slate-400">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Attendance Trend */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900">
                Attendance Trends
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Daily attendance percentage for the selected subject.
              </p>
            </div>

            {trendData.length === 0 ? (
              <div className="flex h-72 items-center justify-center">
                <p className="text-sm text-slate-400">
                  No attendance data available yet.
                </p>
              </div>
            ) : (
              <div className="h-72 w-full">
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
                    />

                    <Line
                      type="monotone"
                      dataKey="percentage"
                      name="Attendance"
                      stroke="#635BFF"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Student-wise Attendance Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold text-slate-900">
                Student-wise Attendance
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Attendance records of students enrolled in this subject.
              </p>
            </div>

            {studentsLoading ? (
              <div className="p-10 text-center text-sm text-slate-400">
                Loading enrolled students...
              </div>
            ) : studentData.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-400">
                No enrolled students found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Student</th>
                      <th className="px-5 py-4">Total Records</th>
                      <th className="px-5 py-4">Present</th>
                      <th className="px-5 py-4">Absent</th>
                      <th className="px-5 py-4">Attendance</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {studentData.map((student) => (
                      <tr
                        key={student.studentId}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4 font-medium text-slate-800">
                          {student.name}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {student.total}
                        </td>

                        <td className="px-5 py-4 font-medium text-green-600">
                          {student.present}
                        </td>

                        <td className="px-5 py-4 font-medium text-red-600">
                          {student.absent}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span
                              className={`font-semibold ${
                                student.percentage < 75
                                  ? "text-red-600"
                                  : "text-green-600"
                              }`}
                            >
                              {student.percentage}%
                            </span>

                            <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full ${
                                  student.percentage < 75
                                    ? "bg-red-500"
                                    : "bg-green-500"
                                }`}
                                style={{
                                  width: `${student.percentage}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Low Attendance Alerts */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <h3 className="font-semibold text-amber-900">
              Students with Low Attendance
            </h3>

            <p className="mt-1 text-sm text-amber-700">
              Students whose recorded attendance is below 75%.
            </p>

            {studentData.filter(
              (student) => student.total > 0 && student.percentage < 75,
            ).length === 0 ? (
              <p className="mt-4 text-sm text-green-700">
                No students currently have recorded attendance below 75%.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {studentData
                  .filter(
                    (student) => student.total > 0 && student.percentage < 75,
                  )
                  .map((student) => (
                    <div
                      key={student.studentId}
                      className="flex items-center justify-between rounded-lg bg-white p-3"
                    >
                      <span className="text-sm font-medium text-slate-800">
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
        </>
      )}
    </div>
  );
};

export default TeacherAttendance;
