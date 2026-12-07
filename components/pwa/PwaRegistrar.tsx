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
    // 1. Register ServiceWorker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          // If in standalone PWA and notification is not determined, request permission
          const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
          if (isStandalone && "Notification" in window && Notification.permission === "default") {
            Notification.requestPermission().then((permission) => {
              if (permission === "granted") {
                reg.showNotification("CoSpace Abuja", {
                  body: "Push alerts active! You will receive high match and message notifications.",
                  icon: "/images/copace-icon-nobg.png",
                });
              }
            });
          }
        })
        .catch((err) => console.log("ServiceWorker registration failed:", err));
    }

    // 2. Install Prompt (Only show if not dismissed in this session)
    const isDismissed = sessionStorage.getItem("cospace_pwa_dismissed") === "true";
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches;

    if (isDismissed || isStandalone) {
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
      if (sessionStorage.getItem("cospace_pwa_dismissed") !== "true") {
        setShowBanner(true);
      }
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
      sessionStorage.setItem("cospace_pwa_dismissed", "true");
    }
    setInstallPrompt(null);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    sessionStorage.setItem("cospace_pwa_dismissed", "true");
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
          onClick={handleDismiss}
          className="p-1 text-slate-400 hover:text-white"
          title="Dismiss install prompt"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
