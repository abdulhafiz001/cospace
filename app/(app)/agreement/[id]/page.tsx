"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Printer,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Shield,
  Trash2,
  Check,
  Loader2
} from "lucide-react";
import { formatNaira } from "@/lib/constants/abuja";

interface AgreementUser {
  id: string;
  name: string;
  email: string;
  verificationStatus: string;
}

interface AgreementRecord {
  id: string;
  creatorId: string;
  partnerId: string;
  propertyTitle: string;
  district: string;
  propertyAddress?: string | null;
  annualRentTotal: number;
  splitMode: "FIFTY_FIFTY" | "SIXTY_FORTY" | "CUSTOM";
  creatorSharePct: number;
  partnerSharePct: number;
  powerRule: string;
  securityRule: string;
  wasteRule: string;
  quietHours: string;
  guestRule: string;
  cleaningRule: string;
  creatorAgreedAt?: string | null;
  partnerAgreedAt?: string | null;
  status: "DRAFT" | "PENDING_CONFIRMATION" | "AGREED";
  creator: AgreementUser;
  partner: AgreementUser;
}

interface AgreementPayload {
  agreement: AgreementRecord;
  currentUserId: string;
}

export default function SingleAgreementPage() {
  const params = useParams();
  const agreementId = params.id as string;

  const [data, setData] = useState<AgreementPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [splitMode, setSplitMode] = useState<"FIFTY_FIFTY" | "SIXTY_FORTY">("FIFTY_FIFTY");

  const loadAgreement = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/agreements/${agreementId}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load agreement");
      setData(json);
      setSplitMode(json.agreement.splitMode === "SIXTY_FORTY" ? "SIXTY_FORTY" : "FIFTY_FIFTY");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to load agreement";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const fetchInitial = async () => {
      try {
        const res = await fetch(`/api/agreements/${agreementId}`);
        const json = await res.json();
        if (mounted && res.ok) {
          setData(json);
          setSplitMode(json.agreement.splitMode === "SIXTY_FORTY" ? "SIXTY_FORTY" : "FIFTY_FIFTY");
          setLoading(false);
        }
      } catch (err: unknown) {
        if (mounted) {
          const msg = err instanceof Error ? err.message : "Failed to load agreement";
          setError(msg);
          setLoading(false);
        }
      }
    };
    if (agreementId) {
      fetchInitial();
    }
    return () => {
      mounted = false;
    };
  }, [agreementId]);

  const handleSplitToggle = async (mode: "FIFTY_FIFTY" | "SIXTY_FORTY") => {
    setSplitMode(mode);
    const creatorSharePct = mode === "FIFTY_FIFTY" ? 50 : 60;
    const partnerSharePct = mode === "FIFTY_FIFTY" ? 50 : 40;

    try {
      await fetch(`/api/agreements/${agreementId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          splitMode: mode,
          creatorSharePct,
          partnerSharePct,
        }),
      });
      loadAgreement();
    } catch (err) {
      console.error("Split update error:", err);
    }
  };

  const handleMarkAgreed = async () => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/agreements/${agreementId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "MARK_AGREED" }),
      });
      if (res.ok) {
        loadAgreement();
      }
    } catch (err) {
      console.error("Mark agreed error:", err);
    } finally {
      setUpdating(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="p-8 max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#059669]" />
        <p className="text-xs text-[#64748B]">Loading co-living protocol...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center space-y-4">
        <div className="p-4 bg-red-50 text-red-700 text-xs rounded-2xl max-w-md mx-auto">
          {error || "Agreement not found"}
        </div>
        <Link href="/agreement" className="inline-flex items-center gap-1.5 text-xs text-[#059669]">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Agreements</span>
        </Link>
      </div>
    );
  }

  const { agreement, currentUserId } = data;
  const isCreator = agreement.creatorId === currentUserId;
  const hasCurrentUserAgreed = isCreator ? !!agreement.creatorAgreedAt : !!agreement.partnerAgreedAt;

  const creatorShare = (agreement.annualRentTotal * agreement.creatorSharePct) / 100;
  const partnerShare = (agreement.annualRentTotal * agreement.partnerSharePct) / 100;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6 printable-agreement">
      {/* Top Action Bar (hidden on print) */}
      <div className="flex items-center justify-between no-print">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0F172A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Discover</span>
        </Link>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] shadow-sm transition-all"
        >
          <Printer className="w-3.5 h-3.5 text-[#059669]" />
          <span>Download PDF / Print</span>
        </button>
      </div>

      {/* Main Agreement Paper Card */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 sm:p-10 space-y-8">
        {/* Document Header */}
        <div className="border-b border-[#F1F5F9] pb-6 space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#059669]">
              CoSpace Mutual Co-Living Protocol
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
            Co-Living & Rent-Split Agreement
          </h1>
          <p className="text-xs text-[#64748B]">
            Summary of cost-sharing, utility contributions, and house rules agreed upon between verified flatmates.
          </p>
        </div>

        {/* Flatmate Parties */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Flatmate 1 */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center">
                {agreement.creator.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="font-bold text-xs text-[#0F172A] flex items-center gap-1">
                  <span>{agreement.creator.name}</span>
                  {agreement.creator.verificationStatus === "VERIFIED" && (
                    <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                  )}
                </div>
                <div className="text-[10px] text-[#64748B]">Flatmate 1 • {agreement.creatorSharePct}% Share</div>
              </div>
            </div>

            <div className="text-right">
              {agreement.creatorAgreedAt ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#059669]">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Agreed</span>
                </span>
              ) : (
                <span className="text-[10px] font-bold text-amber-600">Pending</span>
              )}
            </div>
          </div>

          {/* Flatmate 2 */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center">
                {agreement.partner.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="font-bold text-xs text-[#0F172A] flex items-center gap-1">
                  <span>{agreement.partner.name}</span>
                  {agreement.partner.verificationStatus === "VERIFIED" && (
                    <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                  )}
                </div>
                <div className="text-[10px] text-[#64748B]">Flatmate 2 • {agreement.partnerSharePct}% Share</div>
              </div>
            </div>

            <div className="text-right">
              {agreement.partnerAgreedAt ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#059669]">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Agreed</span>
                </span>
              ) : (
                <span className="text-[10px] font-bold text-amber-600">Pending</span>
              )}
            </div>
          </div>
        </div>

        {/* Selected Property Details */}
        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
            Selected Property
          </div>
          <div className="font-bold text-sm text-[#0F172A]">
            {agreement.propertyTitle}
          </div>
          <div className="text-xs text-[#64748B] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#059669]" />
            <span>{agreement.propertyAddress || agreement.district}</span>
          </div>
        </div>

        {/* Annual Rent & Interactive Split */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                Annual Rent & Sharing Ratio
              </h2>
              <p className="text-[11px] text-[#64748B]">
                Interactive rent distribution calculated annually in Nigerian Naira (₦).
              </p>
            </div>

            {/* Split Mode Toggle (disabled on print) */}
            <div className="flex items-center gap-1.5 no-print">
              <button
                type="button"
                onClick={() => handleSplitToggle("FIFTY_FIFTY")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  splitMode === "FIFTY_FIFTY"
                    ? "bg-[#059669] text-white shadow-sm"
                    : "bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569]"
                }`}
              >
                50 / 50 Split
              </button>
              <button
                type="button"
                onClick={() => handleSplitToggle("SIXTY_FORTY")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  splitMode === "SIXTY_FORTY"
                    ? "bg-[#059669] text-white shadow-sm"
                    : "bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569]"
                }`}
              >
                60 / 40 Split
              </button>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-emerald-50/40 border border-emerald-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold text-[#065F46] uppercase tracking-wider">
                Total Annual Rent
              </div>
              <div className="text-2xl font-black text-[#0F172A]">
                {formatNaira(agreement.annualRentTotal)}
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div>
                <div className="text-[10px] font-bold text-[#64748B] uppercase">
                  {agreement.creator.name} ({agreement.creatorSharePct}%)
                </div>
                <div className="text-lg font-black text-[#0F172A]">
                  {formatNaira(creatorShare)}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold text-[#059669] uppercase">
                  {agreement.partner.name} ({agreement.partnerSharePct}%)
                </div>
                <div className="text-lg font-black text-[#059669]">
                  {formatNaira(partnerShare)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Utility Sharing Rules */}
        <div className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            Utility & Operating Expense Rules
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="flex items-center gap-2 font-bold text-xs text-[#0F172A]">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>Power & Generator</span>
              </div>
              <p className="text-[11px] text-[#475569] leading-relaxed">
                {agreement.powerRule}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="flex items-center gap-2 font-bold text-xs text-[#0F172A]">
                <Shield className="w-4 h-4 text-blue-500" />
                <span>Security & Facility</span>
              </div>
              <p className="text-[11px] text-[#475569] leading-relaxed">
                {agreement.securityRule}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="flex items-center gap-2 font-bold text-xs text-[#0F172A]">
                <Trash2 className="w-4 h-4 text-emerald-500" />
                <span>Waste & Water</span>
              </div>
              <p className="text-[11px] text-[#475569] leading-relaxed">
                {agreement.wasteRule}
              </p>
            </div>
          </div>
        </div>

        {/* House Rules Summary */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            House Rules & Harmony Standards
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
              <span className="text-[#64748B] block text-[10px] font-bold uppercase">Quiet Hours</span>
              <span className="font-semibold text-[#0F172A]">{agreement.quietHours}</span>
            </div>
            <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
              <span className="text-[#64748B] block text-[10px] font-bold uppercase">Guest Policy</span>
              <span className="font-semibold text-[#0F172A]">{agreement.guestRule}</span>
            </div>
            <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
              <span className="text-[#64748B] block text-[10px] font-bold uppercase">Cleaning Schedule</span>
              <span className="font-semibold text-[#0F172A]">{agreement.cleaningRule}</span>
            </div>
          </div>
        </div>

        {/* Amber Safety Disclaimer */}
        <div className="p-4 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] text-xs text-[#92400E] space-y-1">
          <div className="flex items-center gap-1.5 font-bold">
            <AlertTriangle className="w-4 h-4 text-[#D97706]" />
            <span>Safety & Tenancy Disclaimer:</span>
          </div>
          <p className="text-[11px] leading-relaxed text-[#78350F]">
            This summary document functions as a mutual co-living protocol between prospective flatmates to align financial and lifestyle expectations. It is non-binding until incorporated into your official landlord tenancy agreement in the FCT.
          </p>
        </div>

        {/* Signatures / Confirmation Status */}
        <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
          <div className="text-xs">
            <span className="text-[#64748B]">Protocol Status:</span>{" "}
            <span
              className={`font-bold ${
                agreement.status === "AGREED" ? "text-[#059669]" : "text-amber-600"
              }`}
            >
              {agreement.status === "AGREED" ? "✓ Fully Finalized by Both Flatmates" : "Pending Dual Confirmation"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!hasCurrentUserAgreed ? (
              <button
                onClick={handleMarkAgreed}
                disabled={updating}
                className="px-6 py-2.5 rounded-xl bg-[#059669] text-white font-semibold text-xs hover:bg-[#047857] shadow-sm shadow-emerald-600/20 flex items-center gap-2 transition-all"
              >
                {updating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>Mark as Agreed</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 text-[#059669] text-xs font-bold border border-emerald-200">
                <CheckCircle2 className="w-4 h-4" />
                <span>You have confirmed this protocol</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
