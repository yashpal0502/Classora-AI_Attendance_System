import React from "react";

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  iconColor = "text-indigo-600",
  iconBg = "bg-indigo-50",
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 font-medium">{title}</p>

          <h2 className="text-3xl font-bold text-slate-900 mt-3">{value}</h2>

          <p className="text-xs text-slate-400 mt-2">{description}</p>
        </div>

        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBg} ${iconColor}`}
        >
          {Icon && <Icon size={23} />}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
