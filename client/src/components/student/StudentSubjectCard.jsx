import React from "react";
import { BookOpen, CalendarDays, CheckCircle2, Trash2 } from "lucide-react";

const StudentSubjectCard = ({ subject, stats, onUnenroll, onViewDetails }) => {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onViewDetails}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onViewDetails();
        }
      }}
      className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
    >
      {/* Subject Information */}
      <div className="flex items-start justify-between">
        <div className="w-12 h-12 bg-indigo-50 text-[#635BFF] rounded-xl flex items-center justify-center">
          <BookOpen size={24} />
        </div>

        <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold">
          {subject.section ? `Section ${subject.section}` : "General"}
        </span>
      </div>
      <h3 className="text-lg font-bold text-slate-900 mt-5">{subject.name}</h3>
      <p className="text-sm text-slate-500 mt-1">
        Subject Code: {subject.subject_code}
      </p>
      {/* Attendance Statistics */}
      <div className="grid grid-cols-2 gap-4 mt-7">
        <div className="bg-slate-50 rounded-xl p-4">
          <div className="flex items-center gap-2 text-slate-500">
            <CalendarDays size={17} />

            <span className="text-xs">Total Classes</span>
          </div>

          <p className="text-2xl font-bold text-slate-900 mt-3">
            {stats.total}
          </p>
        </div>

        <div className="bg-green-50 rounded-xl p-4">
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle2 size={17} />

            <span className="text-xs">Attended</span>
          </div>

          <p className="text-2xl font-bold text-slate-900 mt-3">
            {stats.attended}
          </p>
        </div>
      </div>
      {/* Attendance Percentage */}
      <div className="mt-5">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-slate-500">Attendance</span>

          <span
            className={`text-xs font-semibold ${
              stats.percentage >= 75 ? "text-green-600" : "text-red-500"
            }`}
          >
            {stats.percentage >= 75 ? "Good Standing" : "Attendance Shortage"}
          </span>
        </div>

        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#635BFF] rounded-full transition-all"
            style={{
              width: `${stats.percentage}%`,
            }}
          />
        </div>
      </div>
      {/* Unenroll */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onUnenroll();
        }}
        className="w-full mt-6 pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-sm font-medium text-red-500 hover:text-red-700 transition"
      >
        <Trash2 size={16} />
        Unenroll from this subject
      </button>
    </div>
  );
};

export default StudentSubjectCard;
