import React from "react";
import { useNavigate } from "react-router-dom";
import { GraduationCap, LogOut, UserCircle } from "lucide-react";
import toast from "react-hot-toast";

const StudentLayout = ({ children }) => {
  const navigate = useNavigate();

  const studentData = sessionStorage.getItem("classora_student");

  const student = studentData ? JSON.parse(studentData) : null;

  const handleLogout = () => {
    sessionStorage.removeItem("classora_student");

    toast.success("Logged out successfully");

    navigate("/student/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC]">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
          {/* Branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#635BFF] rounded-xl flex items-center justify-center text-white">
              <GraduationCap size={23} />
            </div>

            <span className="text-xl font-bold text-slate-900">Classora</span>
          </div>

          {/* Student Profile */}
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden sm:flex items-center gap-3">
              <UserCircle size={34} className="text-slate-400" />

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {student?.name || "Student"}
                </p>

                <p className="text-xs text-slate-400">Student Account</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition"
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10">{children}</main>
    </div>
  );
};

export default StudentLayout;
