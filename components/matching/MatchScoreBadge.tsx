import React from "react";

interface MatchScoreBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
}

export default function MatchScoreBadge({ score, size = "md" }: MatchScoreBadgeProps) {
  let colorStyles = "bg-emerald-50 text-[#059669] border-emerald-200";
  if (score < 65) {
    colorStyles = "bg-amber-50 text-amber-700 border-amber-200";
  } else if (score < 80) {
    colorStyles = "bg-blue-50 text-blue-700 border-blue-200";
  }

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[11px] font-bold rounded-lg border",
    md: "px-2.5 py-1 text-xs font-bold rounded-xl border",
    lg: "px-3.5 py-1.5 text-sm font-extrabold rounded-2xl border-2"
  }[size];

  return (
    <div className={`inline-flex items-center gap-1.5 shadow-sm ${colorStyles} ${sizeStyles}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
      <span>{score}% Match</span>
    </div>
  );
}
