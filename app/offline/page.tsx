"use client";

import React from "react";
import { WifiOff, RefreshCw } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center space-y-4">
      <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center shadow-sm">
        <WifiOff className="w-8 h-8" />
      </div>

      <div className="space-y-1">
        <h1 className="text-xl font-bold text-[#0F172A]">You are currently offline</h1>
        <p className="text-xs text-[#64748B] max-w-sm mx-auto">
          CoSpace needs an internet connection to compute live Abuja flatmate compatibility scores and sync chat messages.
        </p>
      </div>

      <button
        onClick={() => typeof window !== "undefined" && window.location.reload()}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#059669] text-white font-semibold text-xs hover:bg-[#047857] transition-all shadow-sm shadow-emerald-600/20"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>Try Reconnecting</span>
      </button>
    </div>
  );
}
