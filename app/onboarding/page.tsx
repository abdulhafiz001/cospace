"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  MapPin,
  User,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  AlertCircle,
  UploadCloud,
  Camera
} from "lucide-react";
import { ABUJA_DISTRICTS, HOBBIES_LIST, formatNaira } from "@/lib/constants/abuja";
import { saveOnboardingProfile } from "@/app/actions/onboarding";

interface OnboardingFormState {
  city: string;
  primaryDistrict: string;
  preferredDistricts: string[];
  budgetMin: number;
  budgetMax: number;
  moveInTimeline: "IMMEDIATE" | "WITHIN_1_MONTH" | "WITHIN_3_MONTHS" | "FLEXIBLE";
  age: number;
  gender: "MALE" | "FEMALE" | "NON_BINARY" | "PREFER_NOT_TO_SAY";
  genderPreference: "ANY" | "MALE_ONLY" | "FEMALE_ONLY" | "SAME_GENDER";
  religion: "ISLAM" | "CHRISTIANITY" | "TRADITIONAL" | "OTHER" | "PREFER_NOT_TO_SAY";
  religiousPreference: "OPEN_TO_ALL" | "SAME_FAITH_ONLY" | "DO_NOT_MIND";
  occupation: "STUDENT" | "NYSC" | "NINE_TO_FIVE" | "REMOTE" | "SELF_EMPLOYED";
  occupationTitle: string;
  bio: string;
  image: string;
  cleanliness: number;
  sleepSchedule: "EARLY_BIRD" | "BALANCED" | "NIGHT_OWL";
  workFromHomeDays: number;
  guestPolicy: "NO_GUESTS" | "OCCASIONAL" | "FREQUENT" | "OVERNIGHT_OK";
  smokingHabit: "NON_SMOKER" | "OUTSIDE_ONLY" | "REGULAR";
  acceptsSmokers: boolean;
  drinkingHabit: "NEVER" | "SOCIAL" | "REGULAR";
  noiseTolerance: number;
  hasPets: boolean;
  acceptsPets: boolean;
  hobbies: string[];
  idType: string;
  idNumber: string;
  documentUrl: string;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // Form State
  const [formData, setFormData] = useState<OnboardingFormState>({
    city: "Abuja",
    primaryDistrict: "Wuse II",
    preferredDistricts: ["Wuse II", "Gwarinpa Estate", "Jahi"],
    budgetMin: 1200000,
    budgetMax: 2000000,
    moveInTimeline: "WITHIN_1_MONTH",

    age: 26,
    gender: "MALE",
    genderPreference: "ANY",
    religion: "PREFER_NOT_TO_SAY",
    religiousPreference: "OPEN_TO_ALL",
    occupation: "NINE_TO_FIVE",
    occupationTitle: "Software Engineer",
    bio: "Productive and easy-going. Looking for a clean, peaceful apartment in Abuja to split with another working professional.",
    image: "",

    cleanliness: 4,
    sleepSchedule: "BALANCED",
    workFromHomeDays: 2,
    guestPolicy: "OCCASIONAL",
    smokingHabit: "NON_SMOKER",
    acceptsSmokers: false,
    drinkingHabit: "SOCIAL",
    noiseTolerance: 3,
    hasPets: false,
    acceptsPets: true,
    hobbies: ["Tech & Coding", "Gym & Fitness", "Cooking & Meal Prep"],

    idType: "NIN",
    idNumber: "",
    documentUrl: ""
  });

  const togglePreferredDistrict = (districtName: string) => {
    setFormData((prev) => {
      const exists = prev.preferredDistricts.includes(districtName);
      return {
        ...prev,
        preferredDistricts: exists
          ? prev.preferredDistricts.filter((d) => d !== districtName)
          : [...prev.preferredDistricts, districtName]
      };
    });
  };

  const toggleHobby = (hobby: string) => {
    setFormData((prev) => {
      const exists = prev.hobbies.includes(hobby);
      return {
        ...prev,
        hobbies: exists
          ? prev.hobbies.filter((h) => h !== hobby)
          : [...prev.hobbies, hobby]
      };
    });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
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
        setFormData((prev) => ({ ...prev, image: json.url }));
      } else {
        setError(json.error || "Failed to upload avatar");
      }
    } catch {
      setError("Failed to upload avatar image");
    } finally {
      setUploadingAvatar(false);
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
        setFormData((prev) => ({ ...prev, documentUrl: json.url }));
      } else {
        setError(json.error || "Failed to upload document");
      }
    } catch {
      setError("Failed to upload verification document");
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleNext = () => {
    setError(null);
    if (step === 1) {
      if (!formData.primaryDistrict) {
        setError("Please select your primary Abuja district");
        return;
      }
      if (formData.budgetMax < formData.budgetMin) {
        setError("Maximum budget must be greater than or equal to minimum budget");
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleBack = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await saveOnboardingProfile(formData);
      if (!res.success) {
        setError(res.error || "Failed to save profile");
        setLoading(false);
        return;
      }

      router.push("/dashboard?onboarded=true");
      router.refresh();
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#059669]">
            <Image
              src="/images/copace-icon-nobg.png"
              alt="CoSpace"
              width={16}
              height={16}
              className="w-4 h-4 object-contain"
            />
            <span>CoSpace Compatibility Onboarding</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Set Your Living Preferences
          </h1>
          <p className="text-xs text-[#64748B]">
            Our algorithm uses this data to calculate deterministic match scores with prospective Abuja flatmates.
          </p>
        </div>

        {/* 4-Step Progress Indicator */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { s: 1, label: "Location & Budget", icon: MapPin },
            { s: 2, label: "About You", icon: User },
            { s: 3, label: "Living Habits", icon: Sparkles },
            { s: 4, label: "Trust & ID", icon: ShieldCheck }
          ].map(({ s, label, icon: Icon }) => {
            const isCompleted = step > s;
            const isCurrent = step === s;
            return (
              <div
                key={s}
                className={`p-2.5 rounded-xl border text-center transition-all ${
                  isCurrent
                    ? "bg-white border-[#059669] shadow-sm shadow-emerald-500/10"
                    : isCompleted
                    ? "bg-emerald-50/50 border-emerald-200 text-[#059669]"
                    : "bg-white/60 border-[#E2E8F0] text-[#94A3B8]"
                }`}
              >
                <div className="flex items-center justify-center mb-1">
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                  ) : (
                    <Icon className={`w-4 h-4 ${isCurrent ? "text-[#059669]" : "text-[#94A3B8]"}`} />
                  )}
                </div>
                <div className="text-[10px] font-bold truncate">
                  Step {s}
                </div>
                <div className="text-[10px] text-[#64748B] hidden sm:block truncate">
                  {label}
                </div>
              </div>
            );
          })}
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Wizard Form Card */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          {/* STEP 1: Location & Budget */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Where &amp; What is Your Rent Budget?</h2>
                <p className="text-xs text-[#64748B]">Set your primary Abuja district and annual rent target.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                  City
                </label>
                <input
                  type="text"
                  disabled
                  value="Abuja, Federal Capital Territory"
                  className="w-full px-3.5 py-2.5 bg-[#F1F5F9] border border-[#CBD5E1] rounded-xl text-sm font-medium text-[#475569] cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                  Primary Preferred District *
                </label>
                <select
                  value={formData.primaryDistrict}
                  onChange={(e) => setFormData({ ...formData, primaryDistrict: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
                >
                  {ABUJA_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name} (Avg: {formatNaira(d.avgRentAnnual)}/yr)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                  Also Open to These Districts (Multi-Select)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ABUJA_DISTRICTS.map((d) => {
                    const selected = formData.preferredDistricts.includes(d.name);
                    return (
                      <button
                        type="button"
                        key={d.id}
                        onClick={() => togglePreferredDistrict(d.name)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                          selected
                            ? "bg-emerald-50 border-[#059669] text-[#059669]"
                            : "bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:border-[#CBD5E1]"
                        }`}
                      >
                        {d.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                    Min Annual Rent Budget (₦)
                  </label>
                  <input
                    type="number"
                    step="50000"
                    value={formData.budgetMin}
                    onChange={(e) => setFormData({ ...formData, budgetMin: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A]"
                  />
                  <span className="text-[11px] text-[#059669] font-medium mt-1 block">
                    {formatNaira(formData.budgetMin)} / year
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                    Max Annual Rent Budget (₦)
                  </label>
                  <input
                    type="number"
                    step="50000"
                    value={formData.budgetMax}
                    onChange={(e) => setFormData({ ...formData, budgetMax: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A]"
                  />
                  <span className="text-[11px] text-[#059669] font-medium mt-1 block">
                    {formatNaira(formData.budgetMax)} / year
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                  Target Move-in Timeline
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: "IMMEDIATE" as const, label: "Immediate (1-2 wks)" },
                    { id: "WITHIN_1_MONTH" as const, label: "Within 1 Month" },
                    { id: "WITHIN_3_MONTHS" as const, label: "Within 3 Months" },
                    { id: "FLEXIBLE" as const, label: "Flexible" }
                  ].map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => setFormData({ ...formData, moveInTimeline: t.id })}
                      className={`p-2.5 rounded-xl border text-xs font-semibold text-center transition-all ${
                        formData.moveInTimeline === t.id
                          ? "bg-emerald-50 border-[#059669] text-[#059669]"
                          : "bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: About & Occupation */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">About You &amp; Your Background</h2>
                <p className="text-xs text-[#64748B]">Help prospective flatmates understand your work and lifestyle identity.</p>
              </div>

              {/* Profile Picture Upload to Cloudinary */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center overflow-hidden border border-emerald-200 flex-shrink-0">
                  {formData.image ? (
                    <img src={formData.image} alt="Avatar Preview" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-6 h-6 text-[#059669]" />
                  )}
                  {uploadingAvatar && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 text-white animate-spin" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="font-bold text-xs text-[#0F172A]">Profile Picture</div>
                  <p className="text-[11px] text-[#64748B]">Upload a friendly photo for your flatmate card.</p>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-emerald-50 hover:border-emerald-200 cursor-pointer transition-colors">
                    <UploadCloud className="w-3.5 h-3.5 text-[#059669]" />
                    <span>{formData.image ? "Change Photo" : "Upload Photo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                    Age
                  </label>
                  <input
                    type="number"
                    min="18"
                    max="70"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                    Gender
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value as OnboardingFormState["gender"] })}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A]"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="NON_BINARY">Non-Binary</option>
                    <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                    Gender Preference
                  </label>
                  <select
                    value={formData.genderPreference}
                    onChange={(e) => setFormData({ ...formData, genderPreference: e.target.value as OnboardingFormState["genderPreference"] })}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A]"
                  >
                    <option value="ANY">Any Gender</option>
                    <option value="MALE_ONLY">Male Only</option>
                    <option value="FEMALE_ONLY">Female Only</option>
                    <option value="SAME_GENDER">Same Gender</option>
                  </select>
                </div>
              </div>

              {/* Religion & Religious Preference (Nigerian Context) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1 uppercase tracking-wider">
                    Your Religion / Faith
                  </label>
                  <select
                    value={formData.religion}
                    onChange={(e) => setFormData({ ...formData, religion: e.target.value as OnboardingFormState["religion"] })}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A]"
                  >
                    <option value="CHRISTIANITY">Christianity</option>
                    <option value="ISLAM">Islam</option>
                    <option value="TRADITIONAL">Traditional Worshipper</option>
                    <option value="OTHER">Other / Non-Religious</option>
                    <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1 uppercase tracking-wider">
                    Flatmate Faith Preference
                  </label>
                  <select
                    value={formData.religiousPreference}
                    onChange={(e) => setFormData({ ...formData, religiousPreference: e.target.value as OnboardingFormState["religiousPreference"] })}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A]"
                  >
                    <option value="OPEN_TO_ALL">Open to all religions (Do not mind)</option>
                    <option value="SAME_FAITH_ONLY">Prefer same faith flatmate only</option>
                    <option value="DO_NOT_MIND">Do not mind any religion</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                  Primary Occupation
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { id: "NINE_TO_FIVE" as const, label: "9–5 Professional" },
                    { id: "REMOTE" as const, label: "Remote Worker" },
                    { id: "NYSC" as const, label: "NYSC Corps Member" },
                    { id: "STUDENT" as const, label: "Student" },
                    { id: "SELF_EMPLOYED" as const, label: "Entrepreneur" }
                  ].map((occ) => (
                    <button
                      type="button"
                      key={occ.id}
                      onClick={() => setFormData({ ...formData, occupation: occ.id })}
                      className={`p-2.5 rounded-xl border text-xs font-semibold text-center transition-all ${
                        formData.occupation === occ.id
                          ? "bg-emerald-50 border-[#059669] text-[#059669]"
                          : "bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]"
                      }`}
                    >
                      {occ.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                  Job Title / Course of Study
                </label>
                <input
                  type="text"
                  value={formData.occupationTitle}
                  onChange={(e) => setFormData({ ...formData, occupationTitle: e.target.value })}
                  placeholder="e.g. Legal Associate, Tech Product Manager, UniAbuja Student"
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                  Short Bio &amp; Lifestyle Note
                </label>
                <textarea
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Share a bit about your routine, interests, and what you look for in a flatmate..."
                  className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A]"
                />
              </div>
            </div>
          )}

          {/* STEP 3: Lifestyle & Living Habits */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Living Habits &amp; Harmony</h2>
                <p className="text-xs text-[#64748B]">These traits power our weighted similarity and dealbreaker filters.</p>
              </div>

              {/* Cleanliness Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#0F172A] uppercase tracking-wider">
                    Cleanliness Standard (1-5)
                  </span>
                  <span className="font-bold text-[#059669]">
                    {formData.cleanliness === 5 ? "Spotless Clean freak" : formData.cleanliness >= 4 ? "Very Tidy" : formData.cleanliness === 3 ? "Moderately Clean" : "Casual / Relaxed"}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={formData.cleanliness}
                  onChange={(e) => setFormData({ ...formData, cleanliness: Number(e.target.value) })}
                  className="w-full accent-[#059669] cursor-pointer"
                />
              </div>

              {/* Sleep Schedule */}
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                  Sleep Schedule
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "EARLY_BIRD" as const, label: "Early Bird (sleeps before 10pm)" },
                    { id: "BALANCED" as const, label: "Balanced (10pm - 12am)" },
                    { id: "NIGHT_OWL" as const, label: "Night Owl (after 12am)" }
                  ].map((s) => (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => setFormData({ ...formData, sleepSchedule: s.id })}
                      className={`p-2.5 rounded-xl border text-xs font-semibold text-center transition-all ${
                        formData.sleepSchedule === s.id
                          ? "bg-emerald-50 border-[#059669] text-[#059669]"
                          : "bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Guest Policy & Work From Home */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                    Guest Policy
                  </label>
                  <select
                    value={formData.guestPolicy}
                    onChange={(e) => setFormData({ ...formData, guestPolicy: e.target.value as OnboardingFormState["guestPolicy"] })}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A]"
                  >
                    <option value="NO_GUESTS">No guests allowed</option>
                    <option value="OCCASIONAL">Occasional daytime visitors</option>
                    <option value="FREQUENT">Frequent guests OK</option>
                    <option value="OVERNIGHT_OK">Overnight guests permitted</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                    Days Working From Home / Week
                  </label>
                  <select
                    value={formData.workFromHomeDays}
                    onChange={(e) => setFormData({ ...formData, workFromHomeDays: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A]"
                  >
                    <option value="0">0 days (Work on-site full time)</option>
                    <option value="1">1-2 days/week</option>
                    <option value="3">3-4 days/week</option>
                    <option value="5">5 days (Full Remote)</option>
                  </select>
                </div>
              </div>

              {/* Smoking & Pets (Dealbreakers) */}
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                <div className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                  Important Dealbreaker Preferences
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-medium text-[#475569] mb-1">Your Smoking Habit</label>
                    <select
                      value={formData.smokingHabit}
                      onChange={(e) => setFormData({ ...formData, smokingHabit: e.target.value as OnboardingFormState["smokingHabit"] })}
                      className="w-full p-2 rounded-lg border border-[#CBD5E1] bg-white"
                    >
                      <option value="NON_SMOKER">Non-Smoker</option>
                      <option value="OUTSIDE_ONLY">Smokes Outside Only</option>
                      <option value="REGULAR">Regular Smoker</option>
                    </select>
                    <label className="flex items-center gap-2 mt-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.acceptsSmokers}
                        onChange={(e) => setFormData({ ...formData, acceptsSmokers: e.target.checked })}
                        className="rounded text-[#059669]"
                      />
                      <span className="text-[#64748B]">Comfortable living with smokers</span>
                    </label>
                  </div>

                  <div>
                    <label className="block font-medium text-[#475569] mb-1">Pets Policy</label>
                    <label className="flex items-center gap-2 mt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.hasPets}
                        onChange={(e) => setFormData({ ...formData, hasPets: e.target.checked })}
                        className="rounded text-[#059669]"
                      />
                      <span className="text-[#475569]">I have a pet</span>
                    </label>
                    <label className="flex items-center gap-2 mt-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.acceptsPets}
                        onChange={(e) => setFormData({ ...formData, acceptsPets: e.target.checked })}
                        className="rounded text-[#059669]"
                      />
                      <span className="text-[#64748B]">Comfortable with flatmate pets</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Hobbies / Interests */}
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                  Interests &amp; Hobbies (Powers Shared Connection Tags)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {HOBBIES_LIST.map((h) => {
                    const selected = formData.hobbies.includes(h);
                    return (
                      <button
                        type="button"
                        key={h}
                        onClick={() => toggleHobby(h)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                          selected
                            ? "bg-emerald-50 border-[#059669] text-[#059669]"
                            : "bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:border-[#CBD5E1]"
                        }`}
                      >
                        {h}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Trust & Identity Verification */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Trust &amp; Identity Verification</h2>
                <p className="text-xs text-[#64748B]">
                  Verified flatmates receive a badge, unlock chat permissions, and get 4x more responses on CoSpace.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-[#059669]">
                  <ShieldCheck className="w-4 h-4" />
                  Why Verify Your Identity?
                </div>
                <p className="text-emerald-800">
                  To protect our Abuja co-living community against scams, admins review your government-issued ID. Unverified users cannot start chats. Your full number is encrypted.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                    Government ID Type
                  </label>
                  <select
                    value={formData.idType}
                    onChange={(e) => setFormData({ ...formData, idType: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A]"
                  >
                    <option value="NIN">National Identity Number (NIN)</option>
                    <option value="INTL_PASSPORT">International Passport</option>
                    <option value="DRIVERS_LICENSE">Driver&apos;s License (FRSC)</option>
                    <option value="VOTERS_CARD">Voter&apos;s Card (INEC)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
                    ID Number (Optional during demo)
                  </label>
                  <input
                    type="text"
                    value={formData.idNumber}
                    onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
                    placeholder="e.g. 54201984210"
                    className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A]"
                  />
                </div>
              </div>

              {/* Direct Document Upload */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border-2 border-dashed border-[#CBD5E1] space-y-2 text-center">
                <div className="w-10 h-10 bg-white rounded-xl shadow-xs border border-[#E2E8F0] flex items-center justify-center mx-auto text-[#059669]">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-[#0F172A]">
                  Upload Your {formData.idType} Document
                </div>
                <p className="text-[11px] text-[#64748B]">
                  Upload a clear photo or PDF slip of your NIN slip, driver&apos;s license, or passport.
                </p>

                {formData.documentUrl && (
                  <div className="p-2 bg-emerald-50 rounded-xl text-[11px] text-[#059669] font-medium flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Document Attached Successfully</span>
                  </div>
                )}

                <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] cursor-pointer transition-all shadow-sm">
                  {uploadingDoc ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Uploading Document...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>{formData.documentUrl ? "Replace File" : "Choose File to Upload"}</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleDocUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-[#0F172A] font-semibold text-xs hover:bg-[#F8FAFC] flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            ) : <div />}

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-xl bg-[#059669] text-white font-semibold text-xs hover:bg-[#047857] flex items-center gap-1.5 transition-colors shadow-sm shadow-emerald-600/20"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={loading}
                onClick={handleSubmit}
                className="px-6 py-2.5 rounded-xl bg-[#059669] text-white font-semibold text-xs hover:bg-[#047857] flex items-center gap-2 transition-all shadow-sm shadow-emerald-600/20 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Computing Compatible Matches...</span>
                  </>
                ) : (
                  <>
                    <span>Complete &amp; Find Flatmates</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
