import React from "react";
import { Link } from "react-router-dom";

import {
  GraduationCap,
  BookOpen,
  ArrowRight,
  Users,
  ScanFace,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const RoleSelectionPage = () => {
  return (
    <div className="min-h-screen bg-[#F7F8FC]">
      {/* Header */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#635BFF] flex items-center justify-center">
              <GraduationCap className="text-white" size={23} />
            </div>

            <span className="text-xl font-bold text-slate-900">Classora</span>
          </Link>

          <Link to="/" className="text-sm text-slate-500 hover:text-[#635BFF]">
            Back to Home
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-16">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">
            <Sparkles size={16} />
            Welcome to Classora
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-6">
            Let's get you started
          </h1>

          <p className="text-slate-500 mt-4 leading-relaxed">
            Select your role to access your personalized attendance management
            experience.
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid md:grid-cols-2 gap-7 mt-14">
          {/* Teacher */}
          <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:border-purple-200 transition-all">
            <div className="w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center">
              <GraduationCap size={32} className="text-[#635BFF]" />
            </div>

            <h2 className="text-2xl font-bold text-slate-900 mt-7">
              I'm a Teacher
            </h2>

            <p className="text-slate-500 text-sm leading-relaxed mt-3">
              Manage subjects, enroll students, analyze classroom attendance and
              review attendance records.
            </p>

            <div className="space-y-3 mt-7">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <BookOpen size={17} className="text-purple-500" />
                Subject management
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <Users size={17} className="text-purple-500" />
                Student enrollment
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <ScanFace size={17} className="text-purple-500" />
                AI attendance analysis
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-9">
              <Link to="/teacher/login" className="flex-1">
                <button className="w-full py-3 rounded-xl bg-[#635BFF] text-white font-semibold hover:bg-[#5148E5] transition flex items-center justify-center gap-2">
                  Login
                  <ArrowRight size={17} />
                </button>
              </Link>

              <Link to="/teacher/register" className="flex-1">
                <button className="w-full py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition">
                  Register
                </button>
              </Link>
            </div>
          </div>

          {/* Student */}
          <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all">
            <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center">
              <BookOpen size={30} className="text-blue-600" />
            </div>

            <h2 className="text-2xl font-bold text-slate-900 mt-7">
              I'm a Student
            </h2>

            <p className="text-slate-500 text-sm leading-relaxed mt-3">
              Access enrolled subjects, join classes and view your attendance
              history.
            </p>

            <div className="space-y-3 mt-7">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <ScanFace size={17} className="text-blue-500" />
                Face-based login
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <BookOpen size={17} className="text-blue-500" />
                Subject enrollment
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <ShieldCheck size={17} className="text-blue-500" />
                Attendance history
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-9">
              <Link to="/student/login" className="flex-1">
                <button className="w-full py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2">
                  Login
                  <ArrowRight size={17} />
                </button>
              </Link>

              <Link to="/student/register" className="flex-1">
                <button className="w-full py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition">
                  Register
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Information */}
        <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-slate-500">
          <span className="flex items-center gap-2">
            <ShieldCheck size={17} className="text-green-500" />
            Biometric-based recognition
          </span>

          <span className="flex items-center gap-2">
            <Users size={17} className="text-purple-500" />
            Separate teacher and student access
          </span>
        </div>
      </main>
    </div>
  );
};

export default RoleSelectionPage;
