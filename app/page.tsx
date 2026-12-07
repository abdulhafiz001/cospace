import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Sliders,
  ShieldCheck,
  CalendarCheck,
  FileText,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { ABUJA_DISTRICTS, formatNaira } from "@/lib/constants/abuja";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/images/CoSpace-logo.png"
              alt="CoSpace Logo"
              width={140}
              height={36}
              className="h-8 w-auto object-contain"
              priority
            />
            <span className="hidden sm:inline-block ml-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[10px] font-semibold text-[#059669] border border-emerald-200">
              Abuja, FCT
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-semibold text-[#0F172A] hover:text-[#059669] px-3.5 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="text-sm font-semibold text-white bg-[#059669] hover:bg-[#047857] px-4 py-2 rounded-xl shadow-sm shadow-emerald-600/20 transition-all flex items-center gap-1.5"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#059669]">
                <MapPin className="w-3.5 h-3.5" />
                <span>Case Study: Cost-Shared Housing in Abuja, Nigeria</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#0F172A] tracking-tight leading-[1.12]">
                Find Compatible Flatmates. <br />
                <span className="text-[#059669]">Cut Abuja Rent in Half.</span>
              </h1>

              <p className="text-lg text-[#64748B] max-w-2xl leading-relaxed">
                CoSpace uses a deterministic weighted multi-criteria algorithm to match young professionals, NYSC corps members, and students based on shared annual budget, sleep rhythms, cleanliness, and Abuja district preferences.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href="/signup"
                  className="px-6 py-3.5 rounded-xl bg-[#059669] text-white font-semibold text-sm hover:bg-[#047857] shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all"
                >
                  <span>Start Compatibility Survey</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/login"
                  className="px-6 py-3.5 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] font-semibold text-sm hover:bg-[#F8FAFC] flex items-center justify-center gap-2 transition-all"
                >
                  <span>View Live Demo Dashboard</span>
                </Link>
              </div>

              {/* Highlights */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-[#E2E8F0]">
                <div>
                  <div className="text-2xl font-bold text-[#0F172A]">35% - 50%</div>
                  <div className="text-xs text-[#64748B]">Average Rent Savings</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#059669]">4-Factor</div>
                  <div className="text-xs text-[#64748B]">Matching Engine</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#0F172A]">17 Districts</div>
                  <div className="text-xs text-[#64748B]">Abuja Coverage</div>
                </div>
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl p-6 border border-[#E2E8F0] shadow-xl shadow-slate-200/60 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white font-bold text-lg flex items-center justify-center">
                      94%
                    </div>
                    <div>
                      <div className="font-bold text-[#0F172A]">Match Compatibility</div>
                      <div className="text-xs text-[#64748B]">Kemi Adeola &amp; Tunde Adebayo</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100/70 text-emerald-800 text-xs font-semibold">
                    Wuse II
                  </span>
                </div>

                <div className="space-y-3 pt-2 text-xs">
                  <div>
                    <div className="flex justify-between font-medium text-[#0F172A] mb-1">
                      <span>Annual Budget Alignment</span>
                      <span className="text-[#059669] font-bold">96%</span>
                    </div>
                    <div className="w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden">
                      <div className="bg-[#059669] h-full rounded-full" style={{ width: "96%" }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-[#0F172A] mb-1">
                      <span>Cleanliness &amp; Lifestyle</span>
                      <span className="text-[#059669] font-bold">92%</span>
                    </div>
                    <div className="w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden">
                      <div className="bg-[#059669] h-full rounded-full" style={{ width: "92%" }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-[#0F172A] mb-1">
                      <span>Work &amp; Sleep Schedule</span>
                      <span className="text-[#059669] font-bold">90%</span>
                    </div>
                    <div className="w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden">
                      <div className="bg-[#059669] h-full rounded-full" style={{ width: "90%" }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-medium text-[#0F172A] mb-1">
                      <span>Social Habits &amp; Guest Policy</span>
                      <span className="text-[#059669] font-bold">88%</span>
                    </div>
                    <div className="w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden">
                      <div className="bg-[#059669] h-full rounded-full" style={{ width: "88%" }} />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                  <div className="text-xs">
                    <span className="text-[#64748B]">Target Property:</span>{" "}
                    <span className="font-semibold text-[#0F172A]">2-Bed Serviced, Wuse II</span>
                  </div>
                  <div className="text-xs font-bold text-[#059669]">
                    ₦1.4M / person / yr
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Pillars of CoSpace */}
      <section className="py-16 bg-white border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              Designed Specifically for Abuja&apos;s Rental Realities
            </h2>
            <p className="mt-2 text-sm text-[#64748B]">
              Rent in Abuja often requires a full year&apos;s payment upfront. CoSpace solves this through verified flatmate matching and safe co-living agreements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#059669] flex items-center justify-center">
                <Sliders className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#0F172A]">Weighted Matching</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Deterministic Euclidean and Jaccard scoring weighing Budget (35%), Hygiene (25%), Schedule (20%), and Social habits (20%).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#0F172A]">NIN / ID Verification</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Admin-moderated government ID verification filters bad actors and provides verified trust badges on discovery cards.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <CalendarCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#0F172A]">Safe Physical Inspection</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Schedule physical meetups at monitored public Abuja landmarks (Jabi Lake Mall, Ceddi Plaza, Banex) before any commitments.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-[#0F172A]">Rent-Split Agreements</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Generate 50/50 or 60/40 annual rent, generator fuel, NEPA, security, and waste utility sharing summaries in clean PDF.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Abuja District Rent Overview */}
      <section className="py-16 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#0F172A]">Abuja Average Annual Rent by District</h2>
              <p className="text-xs text-[#64748B] mt-1">Based on self-contained &amp; 2-bedroom shared flats in the FCT</p>
            </div>
            <Link
              href="/signup"
              className="text-xs font-semibold text-[#059669] hover:underline flex items-center gap-1"
            >
              <span>Find flatmates in your district</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {ABUJA_DISTRICTS.slice(0, 12).map((dist) => (
              <div key={dist.id} className="p-4 rounded-xl bg-white border border-[#E2E8F0] shadow-sm space-y-1">
                <div className="text-xs font-semibold text-[#0F172A] truncate">{dist.name}</div>
                <div className="text-sm font-black text-[#059669]">{formatNaira(dist.avgRentAnnual)}</div>
                <div className="text-[10px] text-[#64748B] truncate">{dist.popularFor}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 bg-white border-t border-[#E2E8F0] text-center text-xs text-[#64748B]">
        <div className="max-w-7xl mx-auto px-4">
          <p className="font-semibold text-[#0F172A]">CoSpace: Compatibility-Driven Flatmate Matching System</p>
          <p className="mt-1">Final-Year Computer Science Capstone Project • Case Study: Abuja, Nigeria • Next.js 16.5 &amp; Neon PostgreSQL</p>
        </div>
      </footer>
    </div>
  );
}
