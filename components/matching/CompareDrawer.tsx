"use client";

import React from "react";
import Link from "next/link";
import { X, ArrowRight, ShieldCheck } from "lucide-react";
import { FlatmateCardData } from "./MatchCard";
import { formatNaira } from "@/lib/constants/abuja";

interface CompareDrawerProps {
  candidates: FlatmateCardData[];
  onRemove: (userId: string) => void;
  onClear: () => void;
}

export default function CompareDrawer({
  candidates,
  onRemove,
  onClear,
}: CompareDrawerProps) {
  if (candidates.length === 0) return null;

  return (
    <div className="fixed bottom-16 md:bottom-4 left-4 right-4 md:left-64 md:right-8 z-40 bg-white rounded-2xl border border-[#CBD5E1] shadow-2xl p-4 sm:p-5 animate-in slide-in-from-bottom duration-200">
      <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9] mb-3">
        <div className="flex items-center gap-2">
          <span className="font-bold text-xs uppercase tracking-wider text-[#0F172A]">
            Candidate Comparison
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[10px] font-bold text-[#059669] border border-emerald-200">
            {candidates.length} of 3 selected
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onClear}
            className="text-xs text-[#64748B] hover:text-red-600 transition-colors"
          >
            Clear all
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {candidates.map((c) => (
          <div
            key={c.userId}
            className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2 relative"
          >
            <button
              onClick={() => onRemove(c.userId)}
              className="absolute top-2.5 right-2.5 p-1 rounded-lg text-[#94A3B8] hover:text-[#0F172A] hover:bg-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="pr-6">
              <div className="font-bold text-xs text-[#0F172A] truncate flex items-center gap-1">
                <span>{c.name}</span>
                {c.verificationStatus === "VERIFIED" && (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                )}
              </div>
              <div className="text-[10px] text-[#059669] font-bold">
                {c.overallScore}% Compatibility
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1 text-[10px] pt-1 border-t border-[#E2E8F0]/60">
              <div>
                <span className="text-[#64748B]">District:</span>{" "}
                <span className="font-semibold text-[#0F172A]">{c.primaryDistrict}</span>
              </div>
              <div>
                <span className="text-[#64748B]">Cleanliness:</span>{" "}
                <span className="font-semibold text-[#0F172A]">{c.cleanliness}/5</span>
              </div>
              <div>
                <span className="text-[#64748B]">Budget Max:</span>{" "}
                <span className="font-semibold text-[#0F172A]">{formatNaira(c.budgetMax)}</span>
              </div>
              <div>
                <span className="text-[#64748B]">Sleep:</span>{" "}
                <span className="font-semibold text-[#0F172A]">{c.sleepSchedule.replace("_", " ")}</span>
              </div>
            </div>

            <Link
              href={`/matches/${c.userId}`}
              className="w-full mt-1 py-1 px-2.5 rounded-lg bg-white border border-[#CBD5E1] text-[11px] font-semibold text-[#0F172A] hover:text-[#059669] flex items-center justify-center gap-1 transition-colors"
            >
              <span>View Breakdown</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
