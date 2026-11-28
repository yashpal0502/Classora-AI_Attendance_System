import React from "react";
import {
  ScanFace,
  Mic,
  BookOpen,
  BarChart3,
  ShieldCheck,
  Users,
  ArrowUpRight,
} from "lucide-react";

const features = [
  {
    icon: ScanFace,
    title: "Face Recognition",
    description:
      "Identify registered students through facial embeddings and an SVM-based classification pipeline.",
    color: "bg-purple-100 text-purple-600",
  },
  {
    icon: Mic,
    title: "Voice Recognition",
    description:
      "Recognize registered speakers using voice embeddings and similarity-based matching.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: BookOpen,
    title: "Subject Management",
    description:
      "Create subjects, organize classes, and manage student enrollment from one place.",
    color: "bg-orange-100 text-orange-600",
  },
  {
    icon: BarChart3,
    title: "Attendance Records",
    description:
      "View attendance records and monitor classroom participation through organized dashboards.",
    color: "bg-green-100 text-green-600",
  },
  {
    icon: Users,
    title: "Student Management",
    description:
      "Maintain student profiles and connect students with their enrolled subjects.",
    color: "bg-pink-100 text-pink-600",
  },
  {
    icon: ShieldCheck,
    title: "Centralized Architecture",
    description:
      "Manage application data through a Python backend and a centralized Supabase database.",
    color: "bg-indigo-100 text-indigo-600",
  },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="py-24 bg-[#F7F8FC]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Heading */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <span className="text-sm font-semibold tracking-wider text-[#635BFF] uppercase">
            Powerful Features
          </span>

          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-4">
            Everything You Need for
            <span className="text-[#635BFF]"> Smart Attendance</span>
          </h2>

          <p className="text-slate-500 mt-5 leading-relaxed">
            From biometric recognition to classroom management, Classora brings
            essential attendance workflows together in a single platform.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group bg-white border border-slate-200 rounded-2xl p-7 hover:shadow-xl hover:shadow-purple-100/50 hover:-translate-y-1 transition-all duration-300"
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center ${feature.color}`}
                >
                  <Icon size={26} />
                </div>

                <h3 className="text-lg font-bold text-slate-800 mt-6">
                  {feature.title}
                </h3>

                <p className="text-sm text-slate-500 leading-relaxed mt-3">
                  {feature.description}
                </p>

                <div className="mt-6 flex items-center text-sm font-semibold text-[#635BFF] opacity-0 group-hover:opacity-100 transition">
                  Learn more
                  <ArrowUpRight size={16} className="ml-1" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
