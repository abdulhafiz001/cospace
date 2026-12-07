import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import PwaRegistrar from "@/components/pwa/PwaRegistrar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CoSpace — Compatibility-Driven Flatmate Matching (Abuja, Nigeria)",
  description:
    "Design and Implementation of a Cloud-Based Compatibility-Driven Flatmate Matching System for Cost-Shared Housing in Abuja, Nigeria.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/images/cospace-icon-logo.png",
    shortcut: "/images/cospace-icon-logo.png",
    apple: "/images/cospace-icon-logo.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#059669",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        {children}
        <PwaRegistrar />
      </body>
    </html>
  );
}
