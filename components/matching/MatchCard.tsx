"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Coins,
  ShieldCheck,
  Bookmark,
  MessageSquare,
  ArrowRight,
  Sparkles,
  Check
} from "lucide-react";
import MatchScoreBadge from "./MatchScoreBadge";
import { formatNaira } from "@/lib/constants/abuja";
import { toggleSavedMatch } from "@/app/actions/saved";

export interface FlatmateCardData {
  userId: string;
  name: string;
  image?: string | null;
  age?: number | null;
  gender: string;
  genderPreference: string;
  religion?: string;
  occupation: string;
  occupationTitle?: string | null;
  primaryDistrict: string;
  budgetMin: number;
  budgetMax: number;
  cleanliness: number;
  sleepSchedule: string;
  verificationStatus: string;
  overallScore: number;
  subScores: {
    budgetAlignment: number;
    cleanlinessLifestyle: number;
    scheduleAlignment: number;
    socialHabits: number;
  };
  sharedHobbies: string[];
  topReasons: string[];
  isSaved?: boolean;
}

interface MatchCardProps {
  flatmate: FlatmateCardData;
  onCompareToggle?: (flatmate: FlatmateCardData) => void;
  isComparing?: boolean;
}

export default function MatchCard({
  flatmate,
  onCompareToggle,
  isComparing = false
}: MatchCardProps) {
  const [saved, setSaved] = useState(flatmate.isSaved ?? false);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSaving(true);
    const res = await toggleSavedMatch(flatmate.userId, flatmate.overallScore);
    if (res.success && res.saved !== undefined) {
      setSaved(res.saved);
    }
    setSaving(false);
  };

  const isVerified = flatmate.verificationStatus === "VERIFIED";

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm hover:shadow-md hover:border-emerald-200 transition-all flex flex-col justify-between overflow-hidden group">
      {/* Top Header */}
      <div className="p-5 pb-4 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] font-bold text-lg flex items-center justify-center border border-emerald-100 flex-shrink-0 overflow-hidden">
              {flatmate.image ? (
                <img src={flatmate.image} alt={flatmate.name} className="w-full h-full object-cover" />
              ) : (
                flatmate.name.charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-sm text-[#0F172A] group-hover:text-[#059669] transition-colors">
                  {flatmate.name}
                </h3>
                {isVerified && (
                  <span title="Identity Verified by Admin">
                    <ShieldCheck className="w-4 h-4 text-[#059669]" />
                  </span>
                )}
              </div>
              <p className="text-xs text-[#64748B]">
                {flatmate.occupationTitle || flatmate.occupation.replace("_", " ")}
                {flatmate.age ? ` • ${flatmate.age} yrs` : ""}
                {flatmate.religion && flatmate.religion !== "PREFER_NOT_TO_SAY" ? ` • ${flatmate.religion.charAt(0) + flatmate.religion.slice(1).toLowerCase()}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <MatchScoreBadge score={flatmate.overallScore} size="md" />
            <button
              onClick={handleSave}
              disabled={saving}
              title={saved ? "Remove from saved" : "Save flatmate"}
              className={`p-2 rounded-xl border transition-colors ${
                saved
                  ? "bg-emerald-50 border-emerald-300 text-[#059669]"
                  : "bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8] hover:text-[#059669] hover:bg-emerald-50/50"
              }`}
            >
              <Bookmark className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
            </button>
          </div>
        </div>

        {/* Location & Budget Pills */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#059669] flex-shrink-0" />
            <span className="font-semibold text-[#0F172A] truncate">
              {flatmate.primaryDistrict}
            </span>
          </div>
          <div className="p-2 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] flex items-center gap-2">
            <Coins className="w-3.5 h-3.5 text-[#059669] flex-shrink-0" />
            <span className="font-semibold text-[#0F172A] truncate">
              {formatNaira(flatmate.budgetMin)} - {formatNaira(flatmate.budgetMax)}
            </span>
          </div>
        </div>

        {/* Key Compatibility Reasons */}
        {flatmate.topReasons.length > 0 && (
          <div className="space-y-1 pt-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#059669]" />
              Algorithm Highlights
            </div>
            <ul className="space-y-1">
              {flatmate.topReasons.slice(0, 2).map((reason, i) => (
                <li key={i} className="text-xs text-[#475569] flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#059669] mt-1.5 flex-shrink-0" />
                  <span className="line-clamp-1">{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Shared Hobbies Tags */}
        {flatmate.sharedHobbies.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {flatmate.sharedHobbies.slice(0, 3).map((h, i) => (
              <span
                key={i}
                className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 text-[10px] font-semibold text-[#059669]"
              >
                {h}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Card Actions Footer */}
      <div className="p-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between gap-2">
        {onCompareToggle && (
          <button
            type="button"
            onClick={() => onCompareToggle(flatmate)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
              isComparing
                ? "bg-[#0F172A] text-white border-[#0F172A]"
                : "bg-white text-[#475569] border-[#CBD5E1] hover:border-[#94A3B8]"
            }`}
          >
            {isComparing ? <Check className="w-3.5 h-3.5" /> : null}
            <span>{isComparing ? "Comparing" : "Compare"}</span>
          </button>
        )}

        <div className="flex items-center gap-2 ml-auto">
          <Link
            href={`/messages?with=${flatmate.userId}`}
            className="p-2 rounded-xl bg-white border border-[#CBD5E1] text-[#475569] hover:text-[#059669] hover:border-[#059669] transition-colors"
            title="Send Message"
          >
            <MessageSquare className="w-4 h-4" />
          </Link>
          <Link
            href={`/matches/${flatmate.userId}`}
            className="px-3.5 py-1.5 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] flex items-center gap-1 transition-all shadow-sm shadow-emerald-600/20"
          >
            <span>View Match</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
