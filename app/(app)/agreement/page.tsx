"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  FileText,
  ArrowRight,
  ShieldCheck,
  Loader2
} from "lucide-react";
import { ABUJA_DISTRICTS, formatNaira } from "@/lib/constants/abuja";

interface FlatmatePartner {
  userId: string;
  name: string;
  verificationStatus: string;
  primaryDistrict: string;
}

interface ExistingAgreement {
  id: string;
  propertyTitle: string;
  district: string;
  splitMode: string;
  status: string;
  annualRentTotal: number;
  creator: { name: string };
  partner: { name: string };
}

function AgreementHub() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const partnerId = searchParams.get("partnerId");

  const [agreements, setAgreements] = useState<ExistingAgreement[]>([]);
  const [partnerProfile, setPartnerProfile] = useState<FlatmatePartner | null>(null);
  const [loading, setLoading] = useState(true);

  // New Agreement Form
  const [propertyTitle, setPropertyTitle] = useState("2-Bedroom Serviced Apartment");
  const [district, setDistrict] = useState("Wuse II");
  const [propertyAddress, setPropertyAddress] = useState("Aminu Kano Crescent, Wuse II, Abuja");
  const [annualRentTotal, setAnnualRentTotal] = useState(2800000);
  const [splitMode, setSplitMode] = useState<"FIFTY_FIFTY" | "SIXTY_FORTY" | "CUSTOM">("FIFTY_FIFTY");
  const [creatorSharePct, setCreatorSharePct] = useState(50);
  const [partnerSharePct, setPartnerSharePct] = useState(50);
  const [powerRule, setPowerRule] = useState("Equal 50/50 split of monthly AEDC prepaid tokens + alternate generator diesel fuel purchases.");
  const [securityRule, setSecurityRule] = useState("Split estate facility management & uniformed security fee equally upon quarterly billing.");
  const [wasteRule, setWasteRule] = useState("Shared monthly Abuja Environmental Protection Board (AEPB) fee and private water tanker refills.");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadData() {
      try {
        const res = await fetch("/api/agreements");
        const json = await res.json();
        if (mounted && res.ok) {
          setAgreements(json.agreements || []);
        }

        if (partnerId) {
          const matchRes = await fetch(`/api/matches/${partnerId}`);
          const matchJson = await matchRes.json();
          if (mounted && matchRes.ok && matchJson.candidate) {
            setPartnerProfile(matchJson.candidate);
            if (matchJson.candidate.primaryDistrict) {
              setDistrict(matchJson.candidate.primaryDistrict);
            }
          }
        }
      } catch (err) {
        console.error("Load agreements error:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      mounted = false;
    };
  }, [partnerId]);

  const handleSplitModeChange = (mode: "FIFTY_FIFTY" | "SIXTY_FORTY" | "CUSTOM") => {
    setSplitMode(mode);
    if (mode === "FIFTY_FIFTY") {
      setCreatorSharePct(50);
      setPartnerSharePct(50);
    } else if (mode === "SIXTY_FORTY") {
      setCreatorSharePct(60);
      setPartnerSharePct(40);
    }
  };

  const handleCreateAgreement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerId || creating) return;

    setCreating(true);
    try {
      const res = await fetch("/api/agreements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerId,
          propertyTitle,
          district,
          propertyAddress,
          annualRentTotal,
          splitMode,
          creatorSharePct,
          partnerSharePct,
          powerRule,
          securityRule,
          wasteRule,
        }),
      });

      const json = await res.json();
      if (res.ok && json.agreementId) {
        router.push(`/agreement/${json.agreementId}`);
      } else {
        alert(json.error || "Failed to create agreement");
      }
    } catch (err) {
      console.error("Create agreement error:", err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">
              Co-Living & Rent-Split Agreements
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[11px] font-bold text-[#059669] border border-emerald-200">
              Legal & Financial Protocol
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Establish clear rent-sharing ratios, generator diesel contributions, and house rules before signing tenancy leases in Abuja.
          </p>
        </div>
      </div>

      {/* If partnerId is provided, show the Agreement Builder Form */}
      {partnerId && partnerProfile ? (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#F1F5F9]">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#059669]">
                Drafting Protocol With
              </div>
              <h2 className="text-xl font-bold text-[#0F172A] flex items-center gap-2 mt-0.5">
                <span>{partnerProfile.name}</span>
                {partnerProfile.verificationStatus === "VERIFIED" && (
                  <ShieldCheck className="w-4 h-4 text-[#059669]" />
                )}
              </h2>
            </div>
            <Link
              href="/agreement"
              className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A]"
            >
              Cancel
            </Link>
          </div>

          <form onSubmit={handleCreateAgreement} className="space-y-5 text-xs">
            {/* Property Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">
                  Property Title / Description
                </label>
                <input
                  type="text"
                  required
                  value={propertyTitle}
                  onChange={(e) => setPropertyTitle(e.target.value)}
                  placeholder="e.g. 2-Bedroom Serviced Flat"
                  className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">
                  Abuja District
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
                >
                  {ABUJA_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">
                Property Address (Optional / Estimated)
              </label>
              <input
                type="text"
                value={propertyAddress}
                onChange={(e) => setPropertyAddress(e.target.value)}
                placeholder="e.g. Aminu Kano Crescent, Wuse II, Abuja"
                className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
              />
            </div>

            {/* Rent & Split Ratios */}
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-sm text-[#0F172A]">
                    Annual Rent & Sharing Ratio
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    Select 50/50 (Equal bedrooms) or 60/40 (Master bedroom vs. Smaller room)
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => handleSplitModeChange("FIFTY_FIFTY")}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                      splitMode === "FIFTY_FIFTY"
                        ? "bg-[#059669] text-white"
                        : "bg-white border border-[#CBD5E1] text-[#475569]"
                    }`}
                  >
                    50 / 50 Split
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSplitModeChange("SIXTY_FORTY")}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                      splitMode === "SIXTY_FORTY"
                        ? "bg-[#059669] text-white"
                        : "bg-white border border-[#CBD5E1] text-[#475569]"
                    }`}
                  >
                    60 / 40 Split
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">
                  Total Annual Rent (₦)
                </label>
                <input
                  type="number"
                  step="50000"
                  value={annualRentTotal}
                  onChange={(e) => setAnnualRentTotal(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-white font-bold text-sm text-[#059669]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 bg-white rounded-xl border border-[#E2E8F0]">
                  <div className="text-[#64748B] text-[10px] uppercase font-bold">Your Share ({creatorSharePct}%)</div>
                  <div className="text-base font-black text-[#0F172A] mt-0.5">
                    {formatNaira((annualRentTotal * creatorSharePct) / 100)} / yr
                  </div>
                </div>
                <div className="p-3 bg-white rounded-xl border border-[#E2E8F0]">
                  <div className="text-[#64748B] text-[10px] uppercase font-bold">{partnerProfile.name}&apos;s Share ({partnerSharePct}%)</div>
                  <div className="text-base font-black text-[#059669] mt-0.5">
                    {formatNaira((annualRentTotal * partnerSharePct) / 100)} / yr
                  </div>
                </div>
              </div>
            </div>

            {/* Utility Rules */}
            <div className="space-y-3">
              <div className="font-bold text-xs uppercase tracking-wider text-[#0F172A]">
                Utility & Living Protocols (Abuja Standards)
              </div>

              <div>
                <label className="block font-medium text-[#475569] mb-1">
                  Power & Generator Fuel Sharing
                </label>
                <textarea
                  rows={2}
                  value={powerRule}
                  onChange={(e) => setPowerRule(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#475569] mb-1">
                  Estate Security & Service Charge
                </label>
                <textarea
                  rows={2}
                  value={securityRule}
                  onChange={(e) => setSecurityRule(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#475569] mb-1">
                  Waste Disposal & Water Refills
                </label>
                <textarea
                  rows={2}
                  value={wasteRule}
                  onChange={(e) => setWasteRule(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#F1F5F9] flex justify-end">
              <button
                type="submit"
                disabled={creating}
                className="px-6 py-2.5 rounded-xl bg-[#059669] text-white font-semibold text-xs hover:bg-[#047857] shadow-sm shadow-emerald-600/20 flex items-center gap-2"
              >
                {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
                <span>Generate Protocol Summary</span>
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Existing Agreements List */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-[#0F172A]">Your Agreements</h2>

        {loading ? (
          <div className="p-8 text-center text-xs text-[#64748B]">Loading agreements...</div>
        ) : agreements.length === 0 && !partnerId ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center space-y-3">
            <div className="w-12 h-12 bg-emerald-50 text-[#059669] rounded-2xl flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-[#0F172A] text-sm">No Co-Living Agreements Drafted</h3>
            <p className="text-xs text-[#64748B] max-w-sm mx-auto">
              When you find a high-compatibility match, click &ldquo;Draft Agreement&rdquo; from their profile or chat to generate a rent-split summary.
            </p>
            <Link
              href="/dashboard"
              className="inline-block mt-2 px-4 py-2 rounded-xl bg-emerald-50 text-[#059669] font-bold text-xs hover:bg-emerald-100 transition-colors"
            >
              Browse Matches
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agreements.map((a) => (
              <div
                key={a.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm space-y-3 hover:border-emerald-200 transition-all flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-[#0F172A]">{a.propertyTitle}</h3>
                      <p className="text-xs text-[#64748B]">{a.district} • {a.splitMode.replace("_", "/")}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        a.status === "AGREED"
                          ? "bg-emerald-50 text-[#059669] border border-emerald-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {a.status.replace("_", " ")}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] text-xs">
                    <span className="text-[#64748B]">Total Annual Rent:</span>{" "}
                    <span className="font-bold text-[#059669]">{formatNaira(a.annualRentTotal)}</span>
                  </div>

                  <div className="text-xs text-[#64748B]">
                    Between <span className="font-semibold text-[#0F172A]">{a.creator.name}</span> and{" "}
                    <span className="font-semibold text-[#0F172A]">{a.partner.name}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F1F5F9] flex justify-end">
                  <Link
                    href={`/agreement/${a.id}`}
                    className="px-3.5 py-1.5 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] flex items-center gap-1.5 transition-all shadow-sm shadow-emerald-600/20"
                  >
                    <span>View & Sign Protocol</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AgreementPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-[#64748B]">Loading Agreement Portal...</div>}>
      <AgreementHub />
    </Suspense>
  );
}
