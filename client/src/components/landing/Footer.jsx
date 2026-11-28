import React from "react";
import { Link } from "react-router-dom";

import { GraduationCap, ScanFace, Mic, ArrowUpRight } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-white">
      <div className="max-w-7xl mx-auto px-6 pt-16 pb-8">
        {/* Main Footer */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Branding */}
          <div>
            <Link to="/" className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#635BFF] flex items-center justify-center">
                <GraduationCap size={25} />
              </div>

              <span className="text-2xl font-bold">Classora</span>
            </Link>

            <p className="text-slate-400 text-sm leading-relaxed mt-6 max-w-xs">
              Bringing intelligent biometric recognition and classroom
              management together through technology.
            </p>

            <div className="flex items-center gap-2 mt-6 text-sm text-slate-400">
              <ScanFace size={17} className="text-purple-400" />
              Face Recognition
            </div>

            <div className="flex items-center gap-2 mt-3 text-sm text-slate-400">
              <Mic size={17} className="text-blue-400" />
              Voice Recognition
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-semibold text-lg mb-6">Explore</h3>

            <div className="space-y-4 text-sm text-slate-400">
              <a href="#features" className="block hover:text-white transition">
                Features
              </a>

              <a
                href="#how-it-works"
                className="block hover:text-white transition"
              >
                How It Works
              </a>

              <a href="#about" className="block hover:text-white transition">
                Technology
              </a>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="font-semibold text-lg mb-6">Platform</h3>

            <div className="space-y-4 text-sm text-slate-400">
              <Link to="/login" className="block hover:text-white transition">
                Teacher Login
              </Link>

              <Link
                to="/student-login"
                className="block hover:text-white transition"
              >
                Student Login
              </Link>

              <Link
                to="/register"
                className="block hover:text-white transition"
              >
                Get Started
              </Link>
            </div>
          </div>

          {/* Technologies */}
          <div>
            <h3 className="font-semibold text-lg mb-6">Technologies</h3>

            <div className="space-y-4 text-sm text-slate-400">
              <p>React & Tailwind CSS</p>

              <p>Python & FastAPI</p>

              <p>Machine Learning</p>

              <p>Supabase</p>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="border-t border-slate-800 mt-16 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} Classora. All rights reserved.
          </p>

          <p className="text-sm text-slate-500">
            Intelligent Attendance Management
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
