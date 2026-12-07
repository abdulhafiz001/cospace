"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function PwaRegistrar() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => console.log("CoSpace ServiceWorker registered:", reg.scope))
        .catch((err) => console.log("ServiceWorker registration failed:", err));
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
      setShowBanner(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") {
      setShowBanner(false);
    }
    setInstallPrompt(null);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 left-4 right-4 md:left-auto md:right-5 z-50 bg-[#0F172A] text-white p-3.5 rounded-2xl shadow-xl flex items-center justify-between gap-3 border border-slate-700 max-w-md animate-in slide-in-from-bottom">
      <div className="flex items-center gap-2.5">
        <Image
          src="/images/copace-icon-nobg.png"
          alt="CoSpace"
          width={32}
          height={32}
          className="w-8 h-8 rounded-xl object-contain flex-shrink-0"
        />
        <div className="text-xs">
          <div className="font-bold">Install CoSpace App</div>
          <div className="text-[10px] text-slate-400">Add to home screen for faster Abuja matching</div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleInstall}
          className="px-3 py-1.5 rounded-xl bg-[#059669] text-white text-[11px] font-bold hover:bg-[#047857] flex items-center gap-1"
        >
          <Download className="w-3 h-3" />
          <span>Install</span>
        </button>
        <button
          onClick={() => setShowBanner(false)}
          className="p-1 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
