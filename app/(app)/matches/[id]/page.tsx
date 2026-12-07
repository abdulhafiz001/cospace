"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ShieldCheck,
  Bookmark,
  MessageSquare,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Coins,
  Sparkles,
  Clock,
  Coffee,
  Loader2
} from "lucide-react";
import { formatNaira } from "@/lib/constants/abuja";
import { toggleSavedMatch } from "@/app/actions/saved";

interface MatchBreakdownPayload {
  candidate: {
    userId: string;
    name: string;
    image?: string | null;
    age?: number | null;
    gender: string;
    religion?: string | null;
    occupation: string;
    occupationTitle?: string | null;
    bio?: string | null;
    primaryDistrict: string;
    budgetMin: number;
    budgetMax: number;
    cleanliness: number;
    sleepSchedule: string;
    workFromHomeDays: number;
    guestPolicy: string;
    smokingHabit: string;
    noiseTolerance: number;
    verificationStatus: string;
    hobbies: string[];
  };
  myProfile: {
    primaryDistrict: string;
    budgetMin: number;
    budgetMax: number;
    cleanliness: number;
    sleepSchedule: string;
    workFromHomeDays: number;
    guestPolicy: string;
    smokingHabit: string;
    noiseTolerance: number;
    religion?: string;
  };
  compatibility: {
    overallScore: number;
    subScores: {
      budgetAlignment: number;
      cleanlinessLifestyle: number;
      scheduleAlignment: number;
      socialHabits: number;
    };
    sharedHobbies: string[];
    topReasons: string[];
    tradeoffs: string[];
  };
  isSaved: boolean;
}

export default function MatchDetailPage() {
  const params = useParams();
  const targetUserId = params.id as string;

  const [data, setData] = useState<MatchBreakdownPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadBreakdown() {
      try {
        const res = await fetch(`/api/matches/${targetUserId}`);
        const json = await res.json();
        if (mounted) {
          if (!res.ok) {
            throw new Error(json.error || "Failed to load match breakdown");
          }
          setData(json);
          setSaved(json.isSaved);
        }
      } catch (err: unknown) {
        if (mounted) {
          const msg = err instanceof Error ? err.message : "Failed to load match breakdown";
          setError(msg);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    if (targetUserId) {
      loadBreakdown();
    }
    return () => {
      mounted = false;
    };
  }, [targetUserId]);

  const handleToggleSave = async () => {
    if (!data) return;
    const res = await toggleSavedMatch(targetUserId, data.compatibility.overallScore);
    if (res.success && res.saved !== undefined) {
      setSaved(res.saved);
    }
  };

  if (loading && !data) {
    return (
      <div className="p-8 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#059669]" />
        <p className="text-xs text-[#64748B]">Calculating deterministic compatibility matrix...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center space-y-4">
        <div className="p-4 bg-red-50 text-red-700 text-xs rounded-2xl max-w-md mx-auto">
          {error || "Match profile not found"}
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#059669] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Discovery</span>
        </Link>
      </div>
    );
  }

  const { candidate, myProfile, compatibility } = data;
  const isVerified = candidate.verificationStatus === "VERIFIED";

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0F172A] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Matches</span>
        </Link>

        <button
          onClick={handleToggleSave}
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
            saved
              ? "bg-emerald-50 border-emerald-300 text-[#059669]"
              : "bg-white border-[#CBD5E1] text-[#475569] hover:border-[#94A3B8]"
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
          <span>{saved ? "Saved" : "Save Flatmate"}</span>
        </button>
      </div>

      {/* Candidate Hero Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-[#059669]/10 text-[#059669] font-black text-2xl flex items-center justify-center border border-emerald-100 flex-shrink-0 overflow-hidden">
            {candidate.image ? (
              <img src={candidate.image} alt={candidate.name} className="w-full h-full object-cover" />
            ) : (
              candidate.name.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight">
                {candidate.name}
              </h1>
              {isVerified && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[10px] font-bold text-[#059669] border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified NIN</span>
                </span>
              )}
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              {candidate.occupationTitle || candidate.occupation.replace("_", " ")}
              {candidate.age ? ` • ${candidate.age} yrs` : ""} • Searching in {candidate.primaryDistrict}
            </p>
            {candidate.bio && (
              <p className="text-xs text-[#475569] mt-2 max-w-xl italic">
                &ldquo;{candidate.bio}&rdquo;
              </p>
            )}
          </div>
        </div>

        {/* Overall Score Ring / Badge */}
        <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] min-w-[140px] text-center self-stretch md:self-auto">
          <div className="text-3xl font-black text-[#059669]">
            {compatibility.overallScore}%
          </div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A] mt-0.5">
            Compatibility
          </div>
          <div className="text-[10px] text-[#64748B]">Deterministic Multi-Factor</div>
        </div>
      </div>

      {/* 4 Category Sub-Scores Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Category 1: Budget & District (35%) */}
        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-xs text-[#0F172A]">
              <Coins className="w-4 h-4 text-[#059669]" />
              <span>Budget &amp; District Alignment (35% Weight)</span>
            </div>
            <span className="font-extrabold text-sm text-[#059669]">
              {compatibility.subScores.budgetAlignment}%
            </span>
          </div>
          <div className="w-full bg-[#E2E8F0] h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-[#059669] h-full rounded-full transition-all duration-500"
              style={{ width: `${compatibility.subScores.budgetAlignment}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-[#64748B]">
            <span>District: {candidate.primaryDistrict}</span>
            <span>Target: {formatNaira(candidate.budgetMin)} - {formatNaira(candidate.budgetMax)}</span>
          </div>
        </div>

        {/* Category 2: Cleanliness & Lifestyle (25%) */}
        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-xs text-[#0F172A]">
              <Sparkles className="w-4 h-4 text-[#059669]" />
              <span>Cleanliness &amp; Lifestyle (25% Weight)</span>
            </div>
            <span className="font-extrabold text-sm text-[#059669]">
              {compatibility.subScores.cleanlinessLifestyle}%
            </span>
          </div>
          <div className="w-full bg-[#E2E8F0] h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-[#059669] h-full rounded-full transition-all duration-500"
              style={{ width: `${compatibility.subScores.cleanlinessLifestyle}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-[#64748B]">
            <span>Cleanliness: {candidate.cleanliness}/5</span>
            <span>Smoking: {candidate.smokingHabit.replace("_", " ").toLowerCase()}</span>
          </div>
        </div>

        {/* Category 3: Work & Sleep Schedule (20%) */}
        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-xs text-[#0F172A]">
              <Clock className="w-4 h-4 text-[#059669]" />
              <span>Work &amp; Sleep Schedule (20% Weight)</span>
            </div>
            <span className="font-extrabold text-sm text-[#059669]">
              {compatibility.subScores.scheduleAlignment}%
            </span>
          </div>
          <div className="w-full bg-[#E2E8F0] h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-[#059669] h-full rounded-full transition-all duration-500"
              style={{ width: `${compatibility.subScores.scheduleAlignment}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-[#64748B]">
            <span>Sleep: {candidate.sleepSchedule.replace("_", " ")}</span>
            <span>WFH: {candidate.workFromHomeDays} days/week</span>
          </div>
        </div>

        {/* Category 4: Social & Guest Habits (20%) */}
        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-xs text-[#0F172A]">
              <Coffee className="w-4 h-4 text-[#059669]" />
              <span>Social &amp; Guest Habits (20% Weight)</span>
            </div>
            <span className="font-extrabold text-sm text-[#059669]">
              {compatibility.subScores.socialHabits}%
            </span>
          </div>
          <div className="w-full bg-[#E2E8F0] h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-[#059669] h-full rounded-full transition-all duration-500"
              style={{ width: `${compatibility.subScores.socialHabits}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-[#64748B]">
            <span>Guest Policy: {candidate.guestPolicy.replace("_", " ").toLowerCase()}</span>
            <span>Noise Level: {candidate.noiseTolerance}/5</span>
          </div>
        </div>
      </div>

      {/* Algorithm Explanations & Tradeoffs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Highlights */}
        <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-2">
          <div className="font-bold text-xs text-[#065F46] flex items-center gap-1.5 uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4 text-[#059669]" />
            Why You Two Match Well
          </div>
          <ul className="space-y-1.5 pt-1">
            {compatibility.topReasons.map((r: string, idx: number) => (
              <li key={idx} className="text-xs text-[#065F46] flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#059669] mt-1.5 flex-shrink-0" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tradeoffs & Advice */}
        <div className="p-5 rounded-2xl bg-amber-50/50 border border-amber-200/60 space-y-2">
          <div className="font-bold text-xs text-[#92400E] flex items-center gap-1.5 uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4 text-[#D97706]" />
            Nuances &amp; Discussion Points
          </div>
          <ul className="space-y-1.5 pt-1">
            {compatibility.tradeoffs.length > 0 ? (
              compatibility.tradeoffs.map((t: string, idx: number) => (
                <li key={idx} className="text-xs text-[#92400E] flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] mt-1.5 flex-shrink-0" />
                  <span>{t}</span>
                </li>
              ))
            ) : (
              <li className="text-xs text-[#92400E]">
                No significant lifestyle divergences detected. Excellent day-to-day compatibility!
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Side-by-Side Comparison Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#F1F5F9] bg-[#F8FAFC]">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            Living Habits Comparison Matrix
          </h2>
        </div>
        <div className="divide-y divide-[#F1F5F9] text-xs">
          <div className="grid grid-cols-3 p-3.5 bg-white font-semibold text-[#64748B]">
            <div>Living Factor</div>
            <div className="text-center font-bold text-[#0F172A]">You</div>
            <div className="text-center font-bold text-[#059669]">{candidate.name}</div>
          </div>
          <div className="grid grid-cols-3 p-3.5 bg-[#F8FAFC]/50">
            <div className="font-medium text-[#475569]">Primary District</div>
            <div className="text-center text-[#0F172A]">{myProfile.primaryDistrict}</div>
            <div className="text-center font-semibold text-[#059669]">{candidate.primaryDistrict}</div>
          </div>
          <div className="grid grid-cols-3 p-3.5 bg-white">
            <div className="font-medium text-[#475569]">Max Annual Rent</div>
            <div className="text-center text-[#0F172A]">{formatNaira(myProfile.budgetMax)}</div>
            <div className="text-center font-semibold text-[#059669]">{formatNaira(candidate.budgetMax)}</div>
          </div>
          <div className="grid grid-cols-3 p-3.5 bg-[#F8FAFC]/50">
            <div className="font-medium text-[#475569]">Cleanliness Score</div>
            <div className="text-center text-[#0F172A]">{myProfile.cleanliness} / 5</div>
            <div className="text-center font-semibold text-[#059669]">{candidate.cleanliness} / 5</div>
          </div>
          <div className="grid grid-cols-3 p-3.5 bg-white">
            <div className="font-medium text-[#475569]">Sleep Schedule</div>
            <div className="text-center text-[#0F172A]">{myProfile.sleepSchedule.replace("_", " ")}</div>
            <div className="text-center font-semibold text-[#059669]">{candidate.sleepSchedule.replace("_", " ")}</div>
          </div>
          <div className="grid grid-cols-3 p-3.5 bg-[#F8FAFC]/50">
            <div className="font-medium text-[#475569]">Work From Home</div>
            <div className="text-center text-[#0F172A]">{myProfile.workFromHomeDays} days/wk</div>
            <div className="text-center font-semibold text-[#059669]">{candidate.workFromHomeDays} days/wk</div>
          </div>
          <div className="grid grid-cols-3 p-3.5 bg-white">
            <div className="font-medium text-[#475569]">Smoking Habit</div>
            <div className="text-center text-[#0F172A]">{myProfile.smokingHabit.replace("_", " ")}</div>
            <div className="text-center font-semibold text-[#059669]">{candidate.smokingHabit.replace("_", " ")}</div>
          </div>
          <div className="grid grid-cols-3 p-3.5 bg-[#F8FAFC]/50">
            <div className="font-medium text-[#475569]">Religion / Faith</div>
            <div className="text-center text-[#0F172A]">{myProfile.religion ? myProfile.religion.replace("_", " ") : "Not specified"}</div>
            <div className="text-center font-semibold text-[#059669]">{candidate.religion ? candidate.religion.replace("_", " ") : "Not specified"}</div>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-xs text-[#64748B]">
          Ready to connect? Initiate a safe conversation or schedule an inspection.
        </div>
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <Link
            href={`/agreement?partnerId=${candidate.userId}`}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] font-semibold text-xs hover:bg-[#F8FAFC] flex items-center justify-center gap-1.5 transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-[#059669]" />
            <span>Draft Co-Living Agreement</span>
          </Link>
          <Link
            href={`/messages?with=${candidate.userId}`}
            className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-[#059669] text-white font-semibold text-xs hover:bg-[#047857] flex items-center justify-center gap-1.5 transition-all shadow-sm shadow-emerald-600/20"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Chat / Schedule Inspection</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
