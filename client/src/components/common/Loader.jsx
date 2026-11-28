import React from "react";
import { Loader2 } from "lucide-react";

const Loader = ({ size = "md", text = "Loading...", fullScreen = false }) => {
  const sizes = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-10 h-10",
  };
  return (
    <div
      className={`
        flex flex-col items-center justify-center gap-3
        ${fullScreen ? "min-h-screen" : "py-6"}
      `}
    >
      <Loader2
        className={`
          ${sizes[size]}
          animate-spin text-[#635BFF]
        `}
      />

      {text && <p className="text-sm text-slate-500">{text}</p>}
    </div>
  );
};

export default Loader;
