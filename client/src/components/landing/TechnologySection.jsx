import React from "react";
import {
  BrainCircuit,
  ScanFace,
  Mic,
  Database,
  Code2,
  Server,
  Layers3,
} from "lucide-react";

const highlights = [
  {
    icon: ScanFace,
    value: "128-D",
    title: "Face Embeddings",
    description:
      "Facial features are represented as 128-dimensional numerical vectors using Dlib.",
    color: "bg-purple-100 text-purple-600",
  },
  {
    icon: Mic,
    value: "2 Modalities",
    title: "Biometric Recognition",
    description:
      "The platform includes separate face and voice recognition pipelines.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: Database,
    value: "5 Tables",
    title: "Relational Database",
    description:
      "Teachers, students, subjects, enrollments and attendance records are organized in Supabase.",
    color: "bg-green-100 text-green-600",
  },
  {
    icon: BrainCircuit,
    value: "AI + ML",
    title: "Intelligent Processing",
    description:
      "SVM-based face classification and speaker embedding comparison power biometric identification.",
    color: "bg-orange-100 text-orange-600",
  },
];

const technologies = [
  {
    name: "React",
    category: "Frontend",
    icon: Code2,
  },
  {
    name: "Tailwind CSS",
    category: "UI Styling",
    icon: Layers3,
  },
  {
    name: "Python",
    category: "Backend Language",
    icon: Code2,
  },
  {
    name: "FastAPI",
    category: "Backend Framework",
    icon: Server,
  },
  {
    name: "Supabase",
    category: "Database",
    icon: Database,
  },
  {
    name: "Scikit-learn",
    category: "Machine Learning",
    icon: BrainCircuit,
  },
];

const TechnologySection = () => {
  return (
    <section id="about" className="py-24 bg-[#F7F8FC]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Heading */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <span className="text-sm font-semibold tracking-wider text-[#635BFF] uppercase">
            Technology Behind Classora
          </span>

          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-4">
            Where Artificial Intelligence
            <span className="text-[#635BFF]"> Meets Education</span>
          </h2>

          <p className="text-slate-500 mt-5 leading-relaxed">
            Classora combines machine learning, biometric processing and modern
            web technologies to simplify classroom attendance management.
          </p>
        </div>

        {/* Technical Highlights */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {highlights.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg transition-shadow"
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.color}`}
                >
                  <Icon size={23} />
                </div>

                <h3 className="text-2xl font-bold text-slate-900 mt-6">
                  {item.value}
                </h3>

                <h4 className="font-semibold text-slate-700 mt-1">
                  {item.title}
                </h4>

                <p className="text-sm text-slate-500 leading-relaxed mt-3">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Technology Stack */}
        <div className="mt-20">
          <div className="text-center mb-10">
            <h3 className="text-2xl font-bold text-slate-900">
              Built With Modern Technologies
            </h3>

            <p className="text-slate-500 mt-2">
              Technologies powering the Classora platform.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {technologies.map((tech) => {
              const Icon = tech.icon;

              return (
                <div
                  key={tech.name}
                  className="bg-white border border-slate-200 rounded-xl p-5 text-center hover:border-purple-200 hover:shadow-md transition"
                >
                  <Icon size={26} className="mx-auto text-[#635BFF]" />

                  <h4 className="font-semibold text-sm text-slate-800 mt-4">
                    {tech.name}
                  </h4>

                  <p className="text-xs text-slate-400 mt-1">{tech.category}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Architecture Information */}
        <div className="mt-16 bg-gradient-to-r from-[#635BFF] to-blue-500 rounded-3xl p-8 sm:p-12 text-white">
          <div className="max-w-3xl">
            <span className="text-sm font-medium text-purple-100">
              SYSTEM ARCHITECTURE
            </span>

            <h3 className="text-2xl sm:text-3xl font-bold mt-4">
              One Platform. Multiple Intelligent Components.
            </h3>

            <p className="text-purple-100 leading-relaxed mt-4">
              The React frontend communicates with a Python FastAPI backend. The
              backend coordinates biometric processing and database operations
              through Supabase.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-8">
              {["React", "FastAPI", "AI Pipelines", "Supabase"].map(
                (name, index) => (
                  <div key={name} className="flex items-center gap-3">
                    <span className="px-4 py-2 rounded-lg bg-white/15 border border-white/20 text-sm font-medium">
                      {name}
                    </span>

                    {index !== 3 && <span className="text-purple-200">→</span>}
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TechnologySection;
