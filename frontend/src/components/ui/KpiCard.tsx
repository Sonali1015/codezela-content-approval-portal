import React from "react";

interface KpiCardProps {
  value: number | string;
  label: string;
  icon: React.ReactNode;
  tone?: "default" | "danger";
}

export function KpiCard({
  value,
  label,
  icon,
  tone = "default",
}: KpiCardProps) {
  const formatted =
    typeof value === "number" ? value.toString().padStart(2, "0") : value;

  return (
    <div className="rounded-2xl bg-[#14151A] px-5 py-4 text-white flex items-start justify-between shadow-sm">
      <div>
        <div
          className={`text-[28px] font-bold leading-tight tabular-nums ${
            tone === "danger" ? "text-[#DC2626]" : "text-white"
          }`}
        >
          {formatted}
        </div>
        <div className="mt-1.5 text-xs font-medium text-[#D1D5DB]">{label}</div>
      </div>
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
          tone === "danger"
            ? "border-[#7F1D1D]/60 bg-[#2A151B] text-[#DC2626]"
            : "border-[#581C87]/60 bg-[#22192B] text-[#A855F7]"
        }`}
      >
        {icon}
      </div>
    </div>
  );
}
