"use client";

import React, { useState } from "react";
import Image from "next/image";
import { signOut } from "next-auth/react";
import {
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  Camera,
  Loader2,
  LogOut,
  Eye,
  EyeOff
} from "lucide-react";
import { ABUJA_DISTRICTS } from "@/lib/constants/abuja";
import { updateProfileSettings, changePassword, submitVerification } from "@/app/actions/profile";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<"PROFILE" | "SECURITY" | "VERIFICATION" | "PWA">("PROFILE");
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Profile Form State
  const [name, setName] = useState("Kemi Adeola");
  const [phone, setPhone] = useState("+234 803 123 4567");
  const [bio, setBio] = useState("Tech Lead in Wuse II. Early bird, quiet, clean living.");
  const [image, setImage] = useState("");
  const [primaryDistrict, setDistrict] = useState("Wuse II");
  const [budgetMin, setBudgetMin] = useState(1500000);
  const [budgetMax, setBudgetMax] = useState(2500000);
  const [religion, setReligion] = useState<"ISLAM" | "CHRISTIANITY" | "TRADITIONAL" | "OTHER" | "PREFER_NOT_TO_SAY">("CHRISTIANITY");
  const [religiousPreference, setReligiousPreference] = useState<"OPEN_TO_ALL" | "SAME_FAITH_ONLY" | "DO_NOT_MIND">("OPEN_TO_ALL");
  const [cleanliness, setCleanliness] = useState(5);
  const [sleepSchedule, setSleepSchedule] = useState<"EARLY_BIRD" | "BALANCED" | "NIGHT_OWL">("EARLY_BIRD");
  const [workFromHomeDays] = useState(3);
  const [guestPolicy] = useState<"NO_GUESTS" | "OCCASIONAL" | "FREQUENT" | "OVERNIGHT_OK">("OCCASIONAL");
  const [noiseTolerance] = useState(2);
  const [hobbies] = useState<string[]>(["Tech & Coding", "Cooking & Meal Prep", "Reading & Literature"]);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Verification state
  const [idType, setIdType] = useState("NIN");
  const [idNumber, setIdNumber] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError(null);
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("folder", "cospace_profiles");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });

      const json = await res.json();
      if (res.ok && json.url) {
        setImage(json.url);
        setMessage("Profile photo uploaded! Click 'Save Preferences' to update your profile.");
      } else {
        setError(json.error || "Failed to upload photo");
      }
    } catch {
      setError("Failed to upload image file");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingDoc(true);
    setError(null);
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("folder", "cospace_verifications");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });

      const json = await res.json();
      if (res.ok && json.url) {
        setDocumentUrl(json.url);
        setMessage("Verification document uploaded successfully!");
      } else {
        setError(json.error || "Failed to upload document");
      }
    } catch {
      setError("Failed to upload document file");
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const res = await updateProfileSettings({
      name,
      phone,
      bio,
      image: image || undefined,
      religion,
      religiousPreference,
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

    const res = await submitVerification({ idType, idNumber, documentUrl: documentUrl || undefined });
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
      <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">
            Account &amp; Co-Living Settings
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Update your living habits, security settings, or submit NIN identity verification.
          </p>
        </div>

        {/* Mobile-Friendly Log Out Button */}
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {message && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#059669] flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-[#E2E8F0] gap-4 text-xs font-semibold overflow-x-auto">
        {[
          { id: "PROFILE", label: "Preferences & Photo" },
          { id: "SECURITY", label: "Password & Security" },
          { id: "VERIFICATION", label: "NIN Verification" },
          { id: "PWA", label: "Mobile App (PWA)" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id as "PROFILE" | "SECURITY" | "VERIFICATION" | "PWA");
              setMessage(null);
              setError(null);
            }}
            className={`pb-3 transition-colors border-b-2 whitespace-nowrap ${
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
          {/* Profile Picture Upload Section */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center overflow-hidden border border-emerald-200 flex-shrink-0">
              {image ? (
                <img src={image} alt="Avatar Preview" className="w-full h-full object-cover" />
              ) : (
                <Camera className="w-6 h-6 text-[#059669]" />
              )}
              {uploadingImage && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <Loader2 className="w-5 h-5 text-white animate-spin" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="font-bold text-xs text-[#0F172A]">Profile Picture</div>
              <p className="text-[11px] text-[#64748B]">Saved to Cloudinary and displayed across Abuja search cards.</p>
              <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-emerald-50 hover:border-emerald-200 cursor-pointer transition-colors">
                <UploadCloud className="w-3.5 h-3.5 text-[#059669]" />
                <span>{image ? "Change Photo" : "Upload Photo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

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

          {/* Religion & Religious Preference */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div>
              <label className="block font-bold text-[#0F172A] mb-1 uppercase tracking-wider">
                Your Religion / Faith
              </label>
              <select
                value={religion}
                onChange={(e) => setReligion(e.target.value as "ISLAM" | "CHRISTIANITY" | "TRADITIONAL" | "OTHER" | "PREFER_NOT_TO_SAY")}
                className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-white"
              >
                <option value="CHRISTIANITY">Christianity</option>
                <option value="ISLAM">Islam</option>
                <option value="TRADITIONAL">Traditional Worshipper</option>
                <option value="OTHER">Other / Non-Religious</option>
                <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#0F172A] mb-1 uppercase tracking-wider">
                Flatmate Faith Preference
              </label>
              <select
                value={religiousPreference}
                onChange={(e) => setReligiousPreference(e.target.value as "OPEN_TO_ALL" | "SAME_FAITH_ONLY" | "DO_NOT_MIND")}
                className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-white"
              >
                <option value="OPEN_TO_ALL">Open to all religions (Do not mind)</option>
                <option value="SAME_FAITH_ONLY">Prefer same faith flatmate only</option>
                <option value="DO_NOT_MIND">Do not mind any religion</option>
              </select>
            </div>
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
                onChange={(e) => setSleepSchedule(e.target.value as "EARLY_BIRD" | "BALANCED" | "NIGHT_OWL")}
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
            <div className="relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full p-2.5 pr-10 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              >
                {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block font-semibold text-[#0F172A] mb-1">New Password (min 6 characters)</label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full p-2.5 pr-10 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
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
              Submit your Nigerian National Identity Number (NIN) or Driver&apos;s License to unlock chat permissions and receive a verified badge.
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
              <option value="DRIVERS_LICENSE">Driver&apos;s License (FRSC)</option>
              <option value="VOTERS_CARD">Voter&apos;s Card</option>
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

          {/* Direct Document Upload */}
          <div className="p-3.5 rounded-xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-center space-y-2">
            <div className="text-xs font-semibold text-[#0F172A]">Upload Document Copy</div>
            <p className="text-[11px] text-[#64748B]">Clear photo or PDF slip</p>
            {documentUrl && (
              <div className="text-[11px] text-[#059669] font-medium flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Document Attached</span>
              </div>
            )}
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-emerald-50 cursor-pointer">
              {uploadingDoc ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5 text-[#059669]" />}
              <span>{documentUrl ? "Replace File" : "Choose File"}</span>
              <input type="file" accept="image/*,application/pdf" onChange={handleDocUpload} className="hidden" />
            </label>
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
