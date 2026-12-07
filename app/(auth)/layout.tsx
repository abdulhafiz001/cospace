import React from "react";
import Link from "next/link";
import Image from "next/image";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between py-8 px-4 sm:px-6 lg:px-8">
      {/* Brand Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md flex flex-col items-center">
        <Link href="/" className="flex items-center gap-2.5 group">
          <Image
            src="/images/CoSpace-logo.png"
            alt="CoSpace"
            width={160}
            height={44}
            className="h-10 w-auto object-contain"
            priority
          />
        </Link>
        <p className="mt-2 text-xs text-[#64748B] text-center font-medium">
          Compatibility-Driven Flatmate Matching • Abuja, Nigeria
        </p>
      </div>

      {/* Main Auth Card Container */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-sm border border-[#E2E8F0] rounded-2xl">
          {children}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-[#64748B] mt-8">
        &copy; {new Date().getFullYear()} CoSpace. Final Year Capstone Project (Abuja Case Study).
      </div>
    </div>
  );
}
