import React from "react";
import { Users, UserRound } from "lucide-react";

const EnrolledStudentsTable = ({ students, onUnenroll }) => {
  if (students.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
        <Users size={32} className="mx-auto text-slate-400 mb-3" />

        <h3 className="font-semibold text-slate-800">No students enrolled</h3>

        <p className="text-sm text-slate-500 mt-2">
          Enroll students to start managing attendance.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-100">
        <h2 className="font-bold text-slate-900">Enrolled Students</h2>

        <p className="text-sm text-slate-500 mt-1">
          {students.length} students enrolled in this subject.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[500px] text-sm text-left">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-5 py-4 font-medium">Student</th>
              <th className="px-5 py-4 font-medium">Student ID</th>
              <th className="px-5 py-4 font-medium">Enrollment Status</th>
            </tr>
          </thead>

          <tbody>
            {students.map((record) => {
              const student = record.students;

              return (
                <tr
                  key={record.student_id}
                  className="border-t border-slate-100"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-indigo-50 text-[#635BFF] rounded-full flex items-center justify-center">
                        <UserRound size={18} />
                      </div>

                      <span className="font-medium text-slate-800">
                        {student?.name || "Unknown Student"}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-slate-500">
                    {record.student_id}
                  </td>

                  <td className="px-5 py-4">
                    <span className="px-3 py-1.5 rounded-lg bg-green-50 text-green-700 text-xs font-semibold">
                      Enrolled
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <button
                      onClick={() => onUnenroll?.(record.student_id)}
                      className="text-xs font-semibold text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EnrolledStudentsTable;
