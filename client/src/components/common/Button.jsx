import React from "react";
import { Loader2 } from "lucide-react";

const Button = ({
  children,
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
  ...props
}) => {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary: "bg-[#635BFF] text-white hover:bg-[#5148E5] shadow-sm",

    secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200",

    outline: "border border-slate-200 text-slate-700 hover:bg-slate-50",

    danger: "bg-red-500 text-white hover:bg-red-600",
  };
  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}

      {children}
    </button>
  );
};

export default Button;
