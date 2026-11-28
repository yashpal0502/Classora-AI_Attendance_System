import React from "react";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Bell, UserCircle, Menu } from "lucide-react";

import TeacherSidebar from "./TeacherSidebar";

const TeacherLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const teacherData = sessionStorage.getItem("classora_teacher");

  const teacher = teacherData ? JSON.parse(teacherData) : null;

  return (
    <div className="min-h-screen bg-[#f7f8fc] flex">
      <TeacherSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0">
        {/* Header */}
        <header className="h-16 md:h-20 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            {/* Mobile Menu */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-slate-100"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="hidden sm:block text-sm text-slate-500">
                Teacher Workspace
              </p>

              <h2 className="font-semibold text-slate-800 text-sm sm:text-base">
                Class Management
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            <button className="text-slate-500 hover:text-[#635BFF]">
              <Bell size={21} />
            </button>

            <div className="flex items-center gap-2 md:gap-3">
              <div className="text-right">
                <p className="text-xs md:text-sm font-semibold text-slate-800">
                  {teacher?.name || "Teacher"}
                </p>

                <p className="hidden sm:block text-xs text-slate-400">
                  Teacher Account
                </p>
              </div>

              <UserCircle size={32} className="text-slate-400" />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default TeacherLayout;
