import React from "react";
import { Link } from "react-router-dom";
import { GraduationCap, ShieldCheck } from "lucide-react";

import TeacherRegister from "../components/auth/TeacherRegister";

const TeacherRegisterPage = () => {
  return (
    <div className="min-h-screen bg-[#F7F8FC] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <Link to="/" className="flex justify-center items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-[#635BFF] flex items-center justify-center">
            <GraduationCap className="text-white" size={26} />
          </div>

          <span className="text-2xl font-bold text-slate-900">Classora</span>
        </Link>

        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl shadow-slate-200/50">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-slate-900">
              Create Teacher Account
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              Join Classora and simplify attendance management.
            </p>
          </div>

          <TeacherRegister />
        </div>

        <p className="flex items-center justify-center gap-2 text-xs text-slate-400 mt-7">
          <ShieldCheck size={15} />
          Classora Teacher Portal
        </p>
      </div>
    </div>
  );
};

export default TeacherRegisterPage;
