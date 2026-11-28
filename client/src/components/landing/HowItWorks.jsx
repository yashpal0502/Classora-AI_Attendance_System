import React from "react";
import {
  UserPlus,
  BookOpen,
  ScanFace,
  ClipboardCheck,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: UserPlus,
    title: "Create an Account",
    description:
      "Teachers and students register on Classora and create their respective profiles.",
  },
  {
    number: "02",
    icon: BookOpen,
    title: "Organize Your Classes",
    description:
      "Teachers create subjects and students enroll using the available subject information.",
  },
  {
    number: "03",
    icon: ScanFace,
    title: "Analyze Biometrics",
    description:
      "Submit classroom photographs or audio recordings for face or voice recognition.",
  },
  {
    number: "04",
    icon: ClipboardCheck,
    title: "Review Attendance",
    description:
      "Review recognition results and save the generated attendance records.",
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-sm font-semibold tracking-wider text-[#635BFF] uppercase">
            Simple Workflow
          </span>

          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-4">
            How Classora Works
          </h2>

          <p className="text-slate-500 mt-5 leading-relaxed">
            A straightforward workflow that connects classroom management with
            AI-powered biometric attendance.
          </p>
        </div>

        {/* Steps */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div key={step.number} className="relative">
                <div className="bg-[#F8F9FD] rounded-2xl p-7 border border-slate-100 h-full">
                  <div className="flex items-center justify-between">
                    <span className="text-4xl font-bold text-purple-100">
                      {step.number}
                    </span>

                    <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                      <Icon className="text-[#635BFF]" size={23} />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-slate-800 mt-7">
                    {step.title}
                  </h3>

                  <p className="text-sm text-slate-500 leading-relaxed mt-3">
                    {step.description}
                  </p>
                </div>

                {index !== steps.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-6 z-10 w-5 h-5 items-center justify-center text-purple-400">
                    <ArrowRight size={18} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
