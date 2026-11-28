import React from "react";
import { BookOpen, Users, CalendarDays, ArrowRight } from "lucide-react";

const SubjectCard = ({ subject, onClick }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition">
      <div className="flex items-start justify-between">
        <div className="w-11 h-11 bg-indigo-50 text-[#635BFF] rounded-xl flex items-center justify-center">
          <BookOpen size={22} />
        </div>

        <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg">
          {subject.section}
        </span>
      </div>

      <h3 className="font-bold text-lg text-slate-900 mt-5">{subject.name}</h3>

      <p className="text-sm text-slate-500 mt-1">
        Code: {subject.subject_code}
      </p>

      <div className="grid grid-cols-2 gap-3 mt-6 pt-5 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <Users size={17} className="text-slate-400" />

          <div>
            <p className="text-sm font-semibold text-slate-800">
              {subject.total_students ?? 0}
            </p>

            <p className="text-xs text-slate-400">Students</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <CalendarDays size={17} className="text-slate-400" />

          <div>
            <p className="text-sm font-semibold text-slate-800">
              {subject.total_classes ?? 0}
            </p>

            <p className="text-xs text-slate-400">Classes</p>
          </div>
        </div>
      </div>

      <button
        onClick={onClick}
        className="w-full flex items-center justify-center gap-2 mt-5 py-2.5 rounded-xl bg-indigo-50 text-[#635BFF] text-sm font-semibold hover:bg-indigo-100 transition"
      >
        View Subject
        <ArrowRight size={16} />
      </button>
    </div>
  );
};

export default SubjectCard;
