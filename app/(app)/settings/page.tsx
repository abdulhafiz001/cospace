"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { ABUJA_DISTRICTS } from "@/lib/constants/abuja";
import { updateProfileSettings, changePassword, submitVerification } from "@/app/actions/profile";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<"PROFILE" | "SECURITY" | "VERIFICATION" | "PWA">("PROFILE");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Profile Form State
  const [name, setName] = useState("Kemi Adeola");
  const [phone, setPhone] = useState("+234 803 123 4567");
  const [bio, setBio] = useState("Tech Lead in Wuse II. Early bird, quiet, clean living.");
  const [primaryDistrict, setDistrict] = useState("Wuse II");
  const [budgetMin, setBudgetMin] = useState(1500000);
  const [budgetMax, setBudgetMax] = useState(2500000);
  const [cleanliness, setCleanliness] = useState(5);
  const [sleepSchedule, setSleepSchedule] = useState<"EARLY_BIRD" | "BALANCED" | "NIGHT_OWL">("EARLY_BIRD");
  const [workFromHomeDays, setWfh] = useState(3);
  const [guestPolicy, setGuestPolicy] = useState<"NO_GUESTS" | "OCCASIONAL" | "FREQUENT" | "OVERNIGHT_OK">("OCCASIONAL");
  const [noiseTolerance, setNoise] = useState(2);
  const [hobbies] = useState<string[]>(["Tech & Coding", "Cooking & Meal Prep", "Reading & Literature"]);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Verification state
  const [idType, setIdType] = useState("NIN");
  const [idNumber, setIdNumber] = useState("");

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const res = await updateProfileSettings({
      name,
      phone,
      bio,
      cleanliness,
      sleepSchedule,
      workFromHomeDays,
      guestPolicy,
      noiseTolerance,
      hobbies,
      budgetMin,
      budgetMax,
      primaryDistrict,
      preferredDistricts: [primaryDistrict],
    });

    if (res.success) {
      setMessage("Profile & compatibility preferences updated successfully!");
    } else {
      setError(res.error || "Failed to update profile");
    }
    setLoading(false);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const res = await changePassword({ currentPassword, newPassword });
    if (res.success) {
      setMessage("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
    } else {
      setError(res.error || "Failed to change password");
    }
    setLoading(false);
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const res = await submitVerification({ idType, idNumber });
    if (res.success) {
      setMessage("Verification request submitted! Admins will review your details.");
      setIdNumber("");
    } else {
      setError(res.error || "Failed to submit verification");
    }
    setLoading(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <div className="pb-4 border-b border-[#E2E8F0]">
        <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">
          Account & Co-Living Settings
        </h1>
        <p className="text-xs text-[#64748B] mt-1">
          Update your living habits, security settings, or submit NIN identity verification.
        </p>
      </div>

      {message && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#059669]" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-[#E2E8F0] gap-4 text-xs font-semibold">
        {[
          { id: "PROFILE", label: "Preferences & Habits" },
          { id: "SECURITY", label: "Password & Security" },
          { id: "VERIFICATION", label: "NIN Verification" },
          { id: "PWA", label: "Mobile App (PWA)" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id as any);
              setMessage(null);
              setError(null);
            }}
            className={`pb-3 transition-colors border-b-2 ${
              activeTab === tab.id
                ? "border-[#059669] text-[#059669]"
                : "border-transparent text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Profile & Living Habits */}
      {activeTab === "PROFILE" && (
        <form onSubmit={handleProfileSubmit} className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">Short Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#F1F5F9]">
            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">Primary District</label>
              <select
                value={primaryDistrict}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
              >
                {ABUJA_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">Min Budget (₦)</label>
              <input
                type="number"
                step="50000"
                value={budgetMin}
                onChange={(e) => setBudgetMin(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">Max Budget (₦)</label>
              <input
                type="number"
                step="50000"
                value={budgetMax}
                onChange={(e) => setBudgetMax(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#F1F5F9]">
            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">Cleanliness (1-5)</label>
              <input
                type="range"
                min="1"
                max="5"
                value={cleanliness}
                onChange={(e) => setCleanliness(Number(e.target.value))}
                className="w-full accent-[#059669]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#0F172A] mb-1">Sleep Schedule</label>
              <select
                value={sleepSchedule}
                onChange={(e) => setSleepSchedule(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
              >
                <option value="EARLY_BIRD">Early Bird (before 10pm)</option>
                <option value="BALANCED">Balanced (10pm - 12am)</option>
                <option value="NIGHT_OWL">Night Owl (after 12am)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-[#059669] text-white font-semibold hover:bg-[#047857]"
            >
              {loading ? "Saving..." : "Save Preferences"}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: Security */}
      {activeTab === "SECURITY" && (
        <form onSubmit={handlePasswordSubmit} className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-4 max-w-lg text-xs">
          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
            />
          </div>
          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">New Password (min 6 characters)</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-[#059669] text-white font-semibold hover:bg-[#047857]"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      )}

      {/* TAB 3: Verification */}
      {activeTab === "VERIFICATION" && (
        <form onSubmit={handleVerificationSubmit} className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-4 max-w-lg text-xs">
          <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100 space-y-1">
            <p className="font-bold">National ID / NIN Verification</p>
            <p className="text-[11px] text-emerald-700">
              Submit your Nigerian National Identity Number (NIN) or Driver's License to receive a verified trust badge on all discovery feeds.
            </p>
          </div>
          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">ID Type</label>
            <select
              value={idType}
              onChange={(e) => setIdType(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
            >
              <option value="NIN">National Identity Number (NIN)</option>
              <option value="INTL_PASSPORT">International Passport</option>
              <option value="DRIVERS_LICENSE">Driver's License (FRSC)</option>
              <option value="VOTERS_CARD">Voter's Card</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">ID Number</label>
            <input
              type="text"
              required
              value={idNumber}
              onChange={(e) => setIdNumber(e.target.value)}
              placeholder="e.g. 54201984210"
              className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-[#059669] text-white font-semibold hover:bg-[#047857]"
          >
            {loading ? "Submitting..." : "Submit for Verification"}
          </button>
        </form>
      )}

      {/* TAB 4: PWA App Installation */}
      {activeTab === "PWA" && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-4 max-w-lg text-xs">
          <div className="flex items-center gap-3">
            <Image
              src="/images/copace-icon-nobg.png"
              alt="CoSpace"
              width={48}
              height={48}
              className="w-12 h-12 rounded-2xl object-contain bg-emerald-50 p-1 border border-emerald-100"
            />
            <div>
              <h3 className="font-bold text-sm text-[#0F172A]">CoSpace Mobile PWA</h3>
              <p className="text-[11px] text-[#64748B]">Install to your home screen for instant access in Abuja.</p>
            </div>
          </div>
          <p className="text-[#475569] leading-relaxed">
            CoSpace functions as a Progressive Web App (PWA). You can install it on iOS Safari (Share &gt; Add to Home Screen) or Chrome Android without visiting the Play Store.
          </p>
          <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] text-[11px] text-[#64748B]">
            Service Worker Status: Active (Cache-first offline navigation enabled).
          </div>
        </div>
      )}
    </div>
  );
}
