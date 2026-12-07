"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  ShieldCheck,
  Clock,
  CalendarCheck,
  FileText,
  TrendingUp,
  MapPin,
  ArrowRight,
  Loader2,
  RefreshCw,
  Sparkles
} from "lucide-react";
import { formatNaira } from "@/lib/constants/abuja";

interface KPIStats {
  totalUsers: number;
  verifiedUsers: number;
  pendingVerifications: number;
  scheduledMeetups: number;
  agreedAgreements: number;
}

interface DistrictStat {
  district: string;
  userCount: number;
  avgBudget: number;
}

interface AdminAnalyticsPayload {
  kpis: KPIStats;
  districtStats: DistrictStat[];
}

export default function AdminAnalyticsDashboard() {
  const [data, setData] = useState<AdminAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/analytics");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load admin analytics");
      setData(json);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load analytics";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const fetchInitial = async () => {
      try {
        const res = await fetch("/api/admin/analytics");
        const json = await res.json();
        if (mounted && res.ok) {
          setData(json);
          setLoading(false);
        }
      } catch (err: unknown) {
        if (mounted) {
          const msg = err instanceof Error ? err.message : "Failed to load analytics";
          setError(msg);
          setLoading(false);
        }
      }
    };
    fetchInitial();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading && !data) {
    return (
      <div className="p-8 max-w-6xl mx-auto flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        <p className="text-xs text-slate-400">Loading Abuja platform metrics &amp; intelligence...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 max-w-6xl mx-auto text-center space-y-4">
        <div className="p-4 bg-red-950/50 border border-red-800 text-red-300 text-xs rounded-2xl max-w-md mx-auto">
          {error || "Unable to load analytics"}
        </div>
        <button
          onClick={loadAnalytics}
          className="text-xs text-emerald-400 font-semibold hover:underline"
        >
          Try Reloading
        </button>
      </div>
    );
  }

  const { kpis, districtStats } = data;
  const verifiedPercentage = kpis.totalUsers > 0 ? Math.round((kpis.verifiedUsers / kpis.totalUsers) * 100) : 0;
  const totalDistrictDemand = districtStats.reduce((acc, d) => acc + d.userCount, 0);

  return (
    <div className="p-6 sm:p-8 lg:p-10 max-w-7xl mx-auto space-y-8 text-slate-100">
      {/* Dashboard Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Platform Analytics &amp; FCT Intelligence
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
              Live Metrics
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time aggregate data covering Abuja co-living search demand, average budgets, and identity verification funnel.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/verifications"
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-lg shadow-emerald-900/20 flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Review Verifications ({kpis.pendingVerifications})</span>
          </Link>
          <button
            onClick={loadAnalytics}
            className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            title="Refresh Metrics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold">Total Registered</span>
            <Users className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">{kpis.totalUsers}</div>
          <div className="text-[10px] text-emerald-400 flex items-center gap-1 font-semibold">
            <TrendingUp className="w-3 h-3" />
            <span>Active Abuja Pool</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold">Verified Users</span>
            <ShieldCheck className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-blue-400">{kpis.verifiedUsers}</div>
          <div className="text-[10px] text-slate-400">
            {verifiedPercentage}% of total users verified
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold">Pending Review</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">{kpis.pendingVerifications}</div>
          <Link href="/admin/verifications" className="text-[10px] text-amber-400 hover:underline block font-semibold">
            Needs admin review &rarr;
          </Link>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold">Physical Meetups</span>
            <CalendarCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">{kpis.scheduledMeetups}</div>
          <div className="text-[10px] text-slate-400">Scheduled at safe landmarks</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm space-y-1.5 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span className="font-semibold">Agreed Splits</span>
            <FileText className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-purple-400">{kpis.agreedAgreements}</div>
          <div className="text-[10px] text-slate-400">Finalized co-living agreements</div>
        </div>
      </div>

      {/* Main Stats Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Abuja District Housing Demand Distribution (8 Cols) */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span>Abuja District Housing Demand &amp; Budget Index</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Distribution of flatmate searches and average annual rent budget per district.
              </p>
            </div>
            <span className="text-xs font-bold text-slate-400">
              {districtStats.length} Districts Analyzed
            </span>
          </div>

          <div className="space-y-3.5 pt-2">
            {districtStats.map((stat) => {
              const pct = totalDistrictDemand > 0 ? Math.round((stat.userCount / totalDistrictDemand) * 100) : 0;
              return (
                <div key={stat.district} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-semibold text-white">
                      <span>{stat.district}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {stat.userCount} candidate{stat.userCount === 1 ? "" : "s"} ({pct}%)
                      </span>
                    </div>
                    <div className="text-xs font-bold text-emerald-400">
                      Avg: {formatNaira(stat.avgBudget)}/yr
                    </div>
                  </div>

                  {/* Horizontal Bar Chart Meter */}
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-emerald-600 to-emerald-400 h-full rounded-full transition-all duration-700"
                      style={{ width: `${Math.max(8, pct * 2.2)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Platform Trust & Funnel Health (4 Cols) */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm space-y-6">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Identity Trust Funnel</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Verification status breakdown across active users.
            </p>
          </div>

          {/* Visual Gauge */}
          <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 text-center space-y-2">
            <div className="text-4xl font-black text-emerald-400">
              {verifiedPercentage}%
            </div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Verified Trust Score
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {kpis.verifiedUsers} out of {kpis.totalUsers} users hold verified NIN or government credentials.
            </p>
          </div>

          {/* Funnel Progress Bars */}
          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-300">Verified IDs</span>
                <span className="font-bold text-blue-400">{kpis.verifiedUsers}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-blue-500 h-full rounded-full"
                  style={{ width: `${(kpis.verifiedUsers / Math.max(kpis.totalUsers, 1)) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-300">Pending Review</span>
                <span className="font-bold text-amber-400">{kpis.pendingVerifications}</span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full"
                  style={{ width: `${(kpis.pendingVerifications / Math.max(kpis.totalUsers, 1)) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="text-slate-300">Unverified</span>
                <span className="font-bold text-slate-400">
                  {Math.max(0, kpis.totalUsers - kpis.verifiedUsers - kpis.pendingVerifications)}
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-slate-600 h-full rounded-full"
                  style={{
                    width: `${
                      (Math.max(0, kpis.totalUsers - kpis.verifiedUsers - kpis.pendingVerifications) /
                        Math.max(kpis.totalUsers, 1)) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <Link
              href="/admin/users"
              className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Manage User Directory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
