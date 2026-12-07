"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Mail, Lock, ArrowRight, AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: email.trim().toLowerCase(),
        password,
      });

      if (!res || res.error) {
        setError("Invalid email or password. Please try again.");
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError("An unexpected error occurred during login.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string, roleTitle: string) => {
    setLoading(true);
    setError(null);
    setEmail(demoEmail);
    setPassword("password123");

    const res = await signIn("credentials", {
      redirect: false,
      email: demoEmail,
      password: "password123",
    });

    if (!res || res.error) {
      setError(`Failed to sign in as ${roleTitle}. Run database seeding first.`);
      setLoading(false);
    } else {
      router.push(callbackUrl);
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-[#0F172A]">
          Welcome back to CoSpace
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Find verified, lifestyle-compatible flatmates in Abuja.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="kemi.adeola@gmail.com"
              className="w-full pl-10 pr-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A] placeholder-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-all"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-[#0F172A] uppercase tracking-wider">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[#059669] hover:text-[#047857]"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-10 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-sm text-[#0F172A] placeholder-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669] transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A] p-1 focus:outline-none"
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded text-[#059669] focus:ring-[#059669] border-[#CBD5E1]"
            />
            <span className="text-xs text-[#64748B]">Remember me on this device</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#059669] text-white font-medium text-sm hover:bg-[#047857] active:bg-[#065F46] focus:outline-none focus:ring-2 focus:ring-[#059669]/30 transition-all shadow-sm shadow-emerald-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      {/* Quick Demo Credentials Access */}
      <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
        <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider text-center">
          One-Click Demo Accounts (Abuja Seed Data)
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => handleDemoLogin("kemi.adeola@gmail.com", "Kemi (Wuse II Flatmate)")}
            className="p-2 border border-[#E2E8F0] rounded-lg bg-[#F8FAFC] text-[#0F172A] hover:bg-emerald-50 hover:border-emerald-200 text-left transition-colors"
          >
            <div className="font-semibold text-[11px]">Kemi Adeola</div>
            <div className="text-[10px] text-[#64748B]">Wuse II • Tech Lead</div>
          </button>
          <button
            type="button"
            onClick={() => handleDemoLogin("admin@cospace.ng", "Admin")}
            className="p-2 border border-[#E2E8F0] rounded-lg bg-[#F8FAFC] text-[#0F172A] hover:bg-purple-50 hover:border-purple-200 text-left transition-colors"
          >
            <div className="font-semibold text-[11px] text-purple-700">Admin Account</div>
            <div className="text-[10px] text-[#64748B]">ID Review &amp; Analytics</div>
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-[#64748B]">
        Don&apos;t have an account yet?{" "}
        <Link href="/signup" className="font-semibold text-[#059669] hover:underline">
          Create free account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-[#64748B]">Loading login form...</div>}>
      <LoginContent />
    </Suspense>
  );
}
