import React, { useId } from "react";

const Input = ({
  label,
  type = "text",
  placeholder = "",
  value,
  onChange,
  error,
  helperText,
  icon: Icon,
  required = false,
  className = "",
  ...props
}) => {
  const inputId = useId();
  return (
    <div className={`w-full ${className}`}>
      {/* Label */}
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-slate-700 mb-2"
        >
          {label}

          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Input Container */}
      <div className="relative">
        {/* Optional Icon */}
        {Icon && (
          <Icon
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        )}

        <input
          id={inputId}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          className={`
            w-full rounded-xl border bg-white
            py-3 px-4 text-sm text-slate-800
            placeholder:text-slate-400
            outline-none transition-all

            ${Icon ? "pl-10" : ""}

            ${
              error
                ? "border-red-400 focus:ring-2 focus:ring-red-100"
                : "border-slate-200 focus:border-[#635BFF] focus:ring-2 focus:ring-[#635BFF]/10"
            }
          `}
          {...props}
        />
      </div>

      {/* Error Message */}
      {error && <p className="text-xs text-red-500 mt-1.5">{error}</p>}

      {/* Helper Text */}
      {!error && helperText && (
        <p className="text-xs text-slate-500 mt-1.5">{helperText}</p>
      )}
    </div>
  );
};

export default Input;
