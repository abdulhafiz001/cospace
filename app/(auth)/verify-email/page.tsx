"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Mail, CheckCircle2, ArrowRight, AlertCircle, Loader2, RefreshCw } from "lucide-react";
import { resendVerificationCode } from "@/app/actions/auth";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(30);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Missing email address. Please return to sign up or use the link with your email.");
      return;
    }
    if (!code || code.length < 6) {
      setError("Please enter the complete 6-digit verification code");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const res = await signIn("email-otp", {
        redirect: false,
        email: email.trim().toLowerCase(),
        code: code.trim(),
      });

      if (!res || res.error) {
        setError("Invalid or expired 6-digit code. Please request a new one.");
        setLoading(false);
        return;
      }

      setMessage("Email verified successfully! Redirecting to setup your profile...");
      setTimeout(() => {
        window.location.href = "/onboarding";
      }, 900);
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || resending || !email) return;
    setResending(true);
    setError(null);

    try {
      const res = await resendVerificationCode(email);
      if (res.success) {
        setMessage("A new 6-digit code has been dispatched to your email.");
        setResendCooldown(45);
      } else {
        setError(res.error || "Failed to resend code");
      }
    } catch {
      setError("Failed to resend code");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-emerald-50 text-[#059669] rounded-2xl flex items-center justify-center mx-auto border border-emerald-100">
          <Mail className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold tracking-tight text-[#0F172A]">
          Check Your Email
        </h2>
        <p className="text-xs text-[#64748B] max-w-xs mx-auto">
          We sent a 6-digit verification code to{" "}
          <span className="font-semibold text-[#0F172A]">{email || "your email"}</span>.
        </p>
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

      <form onSubmit={handleVerify} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#0F172A] mb-1.5 uppercase tracking-wider text-center">
            6-Digit Verification Code
          </label>
          <input
            type="text"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="123456"
            className="w-full text-center py-3.5 px-4 bg-[#F8FAFC] border-2 border-[#CBD5E1] rounded-2xl text-2xl font-black text-[#0F172A] tracking-[0.5em] placeholder:tracking-normal placeholder:font-normal placeholder:text-sm placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#059669] transition-all"
            autoFocus
          />
        </div>

        <button
          type="submit"
          disabled={loading || code.length < 6}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#059669] text-white font-medium text-sm hover:bg-[#047857] active:bg-[#065F46] focus:outline-none focus:ring-2 focus:ring-[#059669]/30 transition-all shadow-sm shadow-emerald-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Verifying Code...</span>
            </>
          ) : (
            <>
              <span>Verify &amp; Continue</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="text-center space-y-2 pt-2 border-t border-[#F1F5F9]">
        <p className="text-xs text-[#64748B]">
          Didn&apos;t receive the code?
        </p>
        <button
          type="button"
          disabled={resendCooldown > 0 || resending}
          onClick={handleResend}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] hover:underline disabled:text-[#94A3B8] disabled:no-underline"
        >
          {resending ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <RefreshCw className="w-3.5 h-3.5" />
          )}
          <span>
            {resendCooldown > 0
              ? `Resend code in ${resendCooldown}s`
              : "Resend verification code"}
          </span>
        </button>
      </div>

      <p className="text-center text-xs text-[#64748B]">
        Already verified?{" "}
        <Link href="/login" className="font-semibold text-[#059669] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-[#64748B]">Loading verification portal...</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
