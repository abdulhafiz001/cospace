"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  ShieldCheck,
  RefreshCw,
  Users,
  SlidersHorizontal
} from "lucide-react";
import MatchCard, { FlatmateCardData } from "@/components/matching/MatchCard";
import CompareDrawer from "@/components/matching/CompareDrawer";
import { ABUJA_DISTRICTS, formatNaira } from "@/lib/constants/abuja";

interface DashboardClientProps {
  initialPrimaryDistrict: string;
  initialBudgetMin: number;
  initialBudgetMax: number;
}

export default function DashboardClient({
  initialPrimaryDistrict,
  initialBudgetMin,
  initialBudgetMax,
}: DashboardClientProps) {
  const defaultDistrict = initialPrimaryDistrict || "ALL";
  const sliderMin = Math.min(600000, initialBudgetMin || 600000);
  const sliderMax = Math.max(4500000, initialBudgetMax || 4500000);
  const defaultMaxBudget = Math.min(
    sliderMax,
    Math.max(sliderMin, initialBudgetMax || 3500000)
  );

  const [matches, setMatches] = useState<FlatmateCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [, setError] = useState<string | null>(null);

  // Filters pre-initialized from the user's onboarding preferences
  const [searchQuery, setSearchQuery] = useState("");
  const [district, setDistrict] = useState(defaultDistrict);
  const [minMatch, setMinMatch] = useState(50);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [maxBudget, setMaxBudget] = useState(defaultMaxBudget);

  // Comparison State
  const [compareList, setCompareList] = useState<FlatmateCardData[]>([]);

  const isUsingOnboardingDefaults =
    district === defaultDistrict &&
    maxBudget === defaultMaxBudget &&
    minMatch === 50 &&
    !verifiedOnly &&
    searchQuery.trim() === "";

  const resetToOnboardingDefaults = () => {
    setSearchQuery("");
    setDistrict(defaultDistrict);
    setMinMatch(50);
    setVerifiedOnly(false);
    setMaxBudget(defaultMaxBudget);
  };

  const fetchMatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (district !== "ALL") params.set("district", district);
      if (minMatch > 0) params.set("minMatch", minMatch.toString());
      if (verifiedOnly) params.set("verifiedOnly", "true");
      if (maxBudget) params.set("maxBudget", maxBudget.toString());

      const res = await fetch(`/api/matches?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to load matches");
      }

      setMatches(data.matches || []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to fetch matches";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [district, minMatch, verifiedOnly, maxBudget]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (district !== "ALL") params.set("district", district);
        if (minMatch > 0) params.set("minMatch", minMatch.toString());
        if (verifiedOnly) params.set("verifiedOnly", "true");
        if (maxBudget) params.set("maxBudget", maxBudget.toString());

        const res = await fetch(`/api/matches?${params.toString()}`);
        const data = await res.json();
        if (mounted && res.ok) {
          setMatches(data.matches || []);
        }
      } catch (err: unknown) {
        if (mounted) {
          const msg = err instanceof Error ? err.message : "Failed to fetch matches";
          setError(msg);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [district, minMatch, verifiedOnly, maxBudget]);

  const handleCompareToggle = (flatmate: FlatmateCardData) => {
    setCompareList((prev) => {
      const exists = prev.some((c) => c.userId === flatmate.userId);
      if (exists) {
        return prev.filter((c) => c.userId !== flatmate.userId);
      }
      if (prev.length >= 3) {
        alert("You can compare up to 3 flatmates at a time.");
        return prev;
      }
      return [...prev, flatmate];
    });
  };

  const filteredMatches = matches.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.primaryDistrict.toLowerCase().includes(q) ||
      (m.occupationTitle && m.occupationTitle.toLowerCase().includes(q)) ||
      m.occupation.toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Banner / Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">
              Discover Matches
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[11px] font-bold text-[#059669] border border-emerald-200">
              Abuja Housing Pool
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Ranked by our deterministic compatibility algorithm (Hard constraints + Weighted Cosine/Euclidean similarity).
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {!isUsingOnboardingDefaults && (
            <button
              onClick={resetToOnboardingDefaults}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#059669] hover:bg-emerald-100 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>My Preferences</span>
            </button>
          )}
          <button
            onClick={fetchMatches}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Scores</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-sm space-y-4">
        <div className="flex items-center justify-between text-[11px] text-[#64748B]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#059669]" />
            {isUsingOnboardingDefaults
              ? `Filtered using your onboarding preferences (${defaultDistrict !== "ALL" ? defaultDistrict : "All Districts"} • up to ${formatNaira(defaultMaxBudget)}/yr)`
              : "Custom filter view active"}
          </span>
          {district !== "ALL" && (
            <button
              type="button"
              onClick={() => setDistrict("ALL")}
              className="font-semibold text-[#059669] hover:underline"
            >
              Show all districts
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, role, district..."
              className="w-full pl-9 pr-3.5 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-xs text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
            />
          </div>

          {/* District Select */}
          <div>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
            >
              <option value="ALL">All Abuja Districts</option>
              {ABUJA_DISTRICTS.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Min Match Score */}
          <div>
            <select
              value={minMatch}
              onChange={(e) => setMinMatch(Number(e.target.value))}
              className="w-full px-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
            >
              <option value="50">Min 50% Match</option>
              <option value="65">Min 65% Match</option>
              <option value="75">Min 75% Match (High)</option>
              <option value="85">Min 85% Match (Exceptional)</option>
            </select>
          </div>

          {/* Verified Toggle */}
          <div className="flex items-center">
            <label className="flex items-center gap-2 cursor-pointer bg-[#F8FAFC] px-3.5 py-2 rounded-xl border border-[#CBD5E1] w-full text-xs font-semibold text-[#0F172A]">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="w-4 h-4 rounded text-[#059669] focus:ring-[#059669] border-[#CBD5E1]"
              />
              <ShieldCheck className="w-4 h-4 text-[#059669]" />
              <span>Verified IDs Only</span>
            </label>
          </div>
        </div>

        {/* Budget Limit Slider */}
        <div className="pt-2 border-t border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#0F172A]">Max Annual Rent Budget:</span>
            <span className="font-bold text-[#059669]">{formatNaira(maxBudget)} / yr</span>
          </div>
          <input
            type="range"
            min={sliderMin}
            max={sliderMax}
            step="100000"
            value={maxBudget}
            onChange={(e) => setMaxBudget(Number(e.target.value))}
            className="w-full sm:w-64 accent-[#059669] cursor-pointer"
          />
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#64748B]">
        <div>
          Showing <span className="font-bold text-[#0F172A]">{filteredMatches.length}</span> compatible flatmates
          {district !== "ALL" ? ` in ${district}` : ""}
        </div>
      </div>

      {/* Match Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 bg-white rounded-2xl border border-[#E2E8F0] p-5 animate-pulse space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#E2E8F0]" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-[#E2E8F0] rounded w-2/3" />
                  <div className="h-3 bg-[#E2E8F0] rounded w-1/3" />
                </div>
              </div>
              <div className="h-10 bg-[#F1F5F9] rounded-xl" />
              <div className="h-16 bg-[#F1F5F9] rounded-xl" />
            </div>
          ))}
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center space-y-3">
          <div className="w-12 h-12 bg-emerald-50 text-[#059669] rounded-2xl flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-[#0F172A] text-sm">No Matching Flatmates Found</h3>
          <p className="text-xs text-[#64748B] max-w-sm mx-auto">
            Try broadening your district filter to all Abuja districts, lowering the minimum match percentage, or increasing your maximum annual budget.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              onClick={() => {
                setDistrict("ALL");
                setMinMatch(50);
                setVerifiedOnly(false);
                setMaxBudget(sliderMax);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-50 text-[#059669] font-bold text-xs hover:bg-emerald-100 transition-colors"
            >
              Show All Abuja Districts
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredMatches.map((flatmate) => (
            <MatchCard
              key={flatmate.userId}
              flatmate={flatmate}
              onCompareToggle={handleCompareToggle}
              isComparing={compareList.some((c) => c.userId === flatmate.userId)}
            />
          ))}
        </div>
      )}

      {/* Floating Compare Drawer */}
      <CompareDrawer
        candidates={compareList}
        onRemove={(id) => setCompareList((prev) => prev.filter((c) => c.userId !== id))}
        onClear={() => setCompareList([])}
      />
    </div>
  );
}
