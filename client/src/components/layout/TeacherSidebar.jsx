import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  LogOut,
  GraduationCap,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

const TeacherSidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  const menuItems = [
    {
      label: "Dashboard",
      path: "/teacher/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "My Subjects",
      path: "/teacher/subjects",
      icon: BookOpen,
    },
    {
      label: "Attendance",
      path: "/teacher/attendance",
      icon: ClipboardCheck,
    },
  ];

  const handleLogout = () => {
    sessionStorage.removeItem("classora_teacher");
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed md:sticky top-0 left-0 z-50
          w-64 h-screen bg-white border-r border-slate-200
          flex flex-col flex-shrink-0
          transition-transform duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        {/* Branding */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#635BFF] rounded-xl flex items-center justify-center text-white">
              <GraduationCap size={23} />
            </div>

            <span className="text-xl font-bold text-slate-900">Classora</span>
          </div>

          <button onClick={onClose} className="md:hidden text-slate-500">
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-3 py-3">
            Workspace
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? "bg-indigo-50 text-[#635BFF]"
                      : "text-slate-600 hover:bg-slate-50"
                  }`
                }
              >
                <Icon size={19} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default TeacherSidebar;
