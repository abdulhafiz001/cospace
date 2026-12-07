"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  ShieldCheck,
  Clock,
  CalendarCheck,
  FileText,
  Check,
  X,
  Loader2,
  RefreshCw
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

interface PendingVerificationRequest {
  id: string;
  idType: string;
  idNumberLast4: string;
  documentUrl?: string | null;
  submittedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
  };
}

interface AdminAnalyticsPayload {
  kpis: KPIStats;
  districtStats: DistrictStat[];
  pendingRequests: PendingVerificationRequest[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/analytics");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load admin analytics");
      setData(json);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load admin data";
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
          const msg = err instanceof Error ? err.message : "Failed to load admin data";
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

  const handleVerificationAction = async (requestId: string, action: "APPROVE" | "REJECT") => {
    setProcessingId(requestId);
    try {
      const res = await fetch(`/api/admin/verifications/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        await loadAnalytics();
      } else {
        const json = await res.json();
        alert(json.error || "Action failed");
      }
    } catch (err) {
      console.error("Verification action error:", err);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading && !data) {
    return (
      <div className="p-8 max-w-6xl mx-auto flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
        <p className="text-xs text-[#64748B]">Loading Abuja CoSpace Analytics & Moderation Portal...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 max-w-6xl mx-auto text-center space-y-4">
        <div className="p-4 bg-red-50 text-red-700 text-xs rounded-2xl max-w-md mx-auto">
          {error || "Unable to load data"}
        </div>
        <Link href="/dashboard" className="text-xs text-[#059669] font-semibold hover:underline">
          Return to Flatmate Dashboard
        </Link>
      </div>
    );
  }

  const { kpis, districtStats, pendingRequests } = data;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">
              Admin Moderation & Abuja Analytics
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-[11px] font-bold text-purple-700 border border-purple-200">
              Admin Portal
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Review user identity verifications and inspect district housing demand across the Federal Capital Territory.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            Switch to User View
          </Link>
          <button
            onClick={loadAnalytics}
            className="p-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC]"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm space-y-1">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-[10px] font-bold uppercase">Total Users</span>
            <Users className="w-3.5 h-3.5 text-[#059669]" />
          </div>
          <div className="text-2xl font-black text-[#0F172A]">{kpis.totalUsers}</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm space-y-1">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-[10px] font-bold uppercase">Verified IDs</span>
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-600">{kpis.verifiedUsers}</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm space-y-1">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-[10px] font-bold uppercase">Pending IDs</span>
            <Clock className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-600">{kpis.pendingVerifications}</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm space-y-1">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-[10px] font-bold uppercase">Meetups</span>
            <CalendarCheck className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-[#0F172A]">{kpis.scheduledMeetups}</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-sm space-y-1 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-[10px] font-bold uppercase">Agreed Splits</span>
            <FileText className="w-3.5 h-3.5 text-purple-600" />
          </div>
          <div className="text-2xl font-black text-purple-600">{kpis.agreedAgreements}</div>
        </div>
      </div>

      {/* ID Verification Review Queue */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden space-y-4">
        <div className="p-5 border-b border-[#F1F5F9] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#0F172A]">
              Pending Identity & NIN Verifications
            </h2>
            <p className="text-xs text-[#64748B]">
              Review government ID credentials to grant verified trust badges.
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-[10px] font-bold text-amber-700 border border-amber-200">
            {pendingRequests.length} Pending
          </span>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#64748B]">
            No pending identity verification submissions in queue.
          </div>
        ) : (
          <div className="divide-y divide-[#F1F5F9]">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-[#0F172A]">{req.user.name}</span>
                    <span className="text-[11px] text-[#64748B]">({req.user.email})</span>
                  </div>
                  <div className="text-xs text-[#475569] flex items-center gap-3">
                    <span>
                      Type: <strong className="text-[#0F172A]">{req.idType}</strong>
                    </span>
                    <span>
                      Number: <strong>•••• •••• {req.idNumberLast4}</strong>
                    </span>
                    <span className="text-[10px] text-[#94A3B8]">
                      Submitted: {new Date(req.submittedAt).toLocaleDateString()}
                    </span>
                  </div>
                  {req.documentUrl && (
                    <a
                      href={req.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-[#059669] font-medium hover:underline block pt-0.5"
                    >
                      View Uploaded Document Link ↗
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    onClick={() => handleVerificationAction(req.id, "APPROVE")}
                    disabled={processingId === req.id}
                    className="px-3.5 py-1.5 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] flex items-center gap-1 shadow-sm disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve & Verify</span>
                  </button>
                  <button
                    onClick={() => handleVerificationAction(req.id, "REJECT")}
                    disabled={processingId === req.id}
                    className="px-3.5 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-1 disabled:opacity-50"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Abuja District Demand & Average Rent Stats */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-[#0F172A]">
            Abuja District Demand & Average Rent Budgets
          </h2>
          <p className="text-xs text-[#64748B]">
            Platform analytics aggregated from active flatmate search criteria in the FCT.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
          {districtStats.map((stat) => (
            <div
              key={stat.district}
              className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1"
            >
              <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
                <span>{stat.district}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] border border-emerald-100">
                  {stat.userCount} candidate{stat.userCount === 1 ? "" : "s"}
                </span>
              </div>
              <div className="text-xs text-[#64748B]">
                Average Budget:{" "}
                <span className="font-bold text-[#059669]">{formatNaira(stat.avgBudget)}</span> / yr
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
