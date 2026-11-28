import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  ScanFace,
  Mic,
  Users,
  TrendingUp,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import Button from "../common/Button";

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden bg-white">
      {/* Background Decorations */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-purple-100 rounded-full blur-3xl opacity-60" />

      <div className="absolute bottom-0 -left-32 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-50" />

      <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-28">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-50 border border-purple-100 text-purple-700 text-sm font-medium mb-7">
              <Sparkles size={16} />
              AI-Powered Smart Attendance
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-slate-900">
              Attendance
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#635BFF] to-blue-500">
                Made Smarter.
              </span>
              Learning Made Better.
            </h1>

            <p className="text-slate-500 text-base sm:text-lg leading-relaxed mt-7 max-w-xl">
              Simplify classroom attendance with intelligent face and voice
              recognition. Classora brings students, teachers, and attendance
              management together in one platform.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 mt-9">
              <Link to="/register">
                <Button className="px-7 py-3.5">
                  Get Started
                  <ArrowRight size={18} />
                </Button>
              </Link>

              <a href="#features">
                <Button variant="outline" className="px-7 py-3.5">
                  Explore Features
                </Button>
              </a>
            </div>

            {/* Trust Information */}
            <div className="flex flex-wrap gap-6 mt-10">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <ShieldCheck size={18} className="text-green-500" />
                Secure Architecture
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-500">
                <ScanFace size={18} className="text-purple-500" />
                Face Recognition
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Mic size={18} className="text-blue-500" />
                Voice Recognition
              </div>
            </div>
          </div>

          {/* Right Dashboard Preview */}
          <div className="relative">
            {/* Main Dashboard Card */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl shadow-purple-100/60 p-6 relative z-10">
              {/* Dashboard Header */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <p className="text-sm text-slate-400">Dashboard Preview</p>

                  <h3 className="text-xl font-bold text-slate-800 mt-1">
                    Class Overview
                  </h3>
                </div>

                <div className="w-11 h-11 rounded-xl bg-purple-50 flex items-center justify-center">
                  <Users className="text-[#635BFF]" size={22} />
                </div>
              </div>

              {/* Statistics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-purple-50">
                  <p className="text-sm text-purple-600">Total Students</p>

                  <h2 className="text-3xl font-bold text-slate-800 mt-2">
                    120
                  </h2>

                  <p className="text-xs text-slate-500 mt-2">
                    Illustrative data
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-blue-50">
                  <p className="text-sm text-blue-600">Attendance Rate</p>

                  <h2 className="text-3xl font-bold text-slate-800 mt-2">
                    94.5%
                  </h2>

                  <div className="flex items-center gap-1 text-xs text-green-600 mt-2">
                    <TrendingUp size={13} />
                    Sample metric
                  </div>
                </div>
              </div>

              {/* Recognition Methods */}
              <div className="mt-7">
                <h4 className="font-semibold text-slate-800 mb-4">
                  Recognition Methods
                </h4>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                        <ScanFace className="text-purple-600" size={20} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Face Recognition
                        </p>

                        <p className="text-xs text-slate-500">
                          Facial embedding analysis
                        </p>
                      </div>
                    </div>

                    <CheckCircle2 className="text-green-500" size={20} />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                        <Mic className="text-blue-600" size={20} />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Voice Recognition
                        </p>

                        <p className="text-xs text-slate-500">
                          Speaker embedding analysis
                        </p>
                      </div>
                    </div>

                    <CheckCircle2 className="text-green-500" size={20} />
                  </div>
                </div>
              </div>

              {/* Bottom Information */}
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                <p className="text-xs text-slate-400">
                  AI-powered attendance platform
                </p>

                <span className="text-xs font-semibold text-[#635BFF]">
                  Classora
                </span>
              </div>
            </div>

            {/* Decorative Background */}
            <div className="absolute -bottom-5 -right-5 w-40 h-40 bg-purple-200 rounded-3xl blur-2xl opacity-50" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
