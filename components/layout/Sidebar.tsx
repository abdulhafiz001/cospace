"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Compass,
  Bookmark,
  MessageSquare,
  Bell,
  Settings,
  ShieldAlert,
  LogOut,
  ShieldCheck
} from "lucide-react";

interface SidebarProps {
  user: {
    id: string;
    name: string;
    email: string;
    role?: string;
    image?: string | null;
    verificationStatus?: string;
  };
  unreadMessagesCount?: number;
  unreadNotificationsCount?: number;
}

export default function Sidebar({
  user,
  unreadMessagesCount = 0,
  unreadNotificationsCount = 0,
}: SidebarProps) {
  const pathname = usePathname();

  const navLinks = [
    {
      name: "Discover Matches",
      href: "/dashboard",
      icon: Compass,
      active: pathname === "/dashboard" || pathname.startsWith("/matches"),
    },
    {
      name: "Saved",
      href: "/saved",
      icon: Bookmark,
      active: pathname.startsWith("/saved"),
    },
    {
      name: "Messages",
      href: "/messages",
      icon: MessageSquare,
      active: pathname.startsWith("/messages"),
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : null,
    },
    {
      name: "Notifications",
      href: "/notifications",
      icon: Bell,
      active: pathname.startsWith("/notifications"),
      badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : null,
    },
    {
      name: "Settings",
      href: "/settings",
      icon: Settings,
      active: pathname.startsWith("/settings"),
    },
  ];

  return (
    <aside className="stitch-sidebar hidden md:flex flex-col w-60 h-screen sticky top-0 bg-white border-r border-[#E2E8F0] z-30 select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center border-b border-[#F1F5F9]">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Image
            src="/images/CoSpace-logo.png"
            alt="CoSpace"
            width={130}
            height={34}
            className="h-8 w-auto object-contain"
            priority
          />
        </Link>
      </div>

      {/* Main Navigation Links */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
          Menu
        </div>
        {navLinks.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                link.active
                  ? "bg-emerald-50 text-[#059669]"
                  : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 ${
                    link.active ? "text-[#059669]" : "text-[#64748B]"
                  }`}
                />
                <span>{link.name}</span>
              </div>
              {link.badge && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#059669] text-white">
                  {link.badge}
                </span>
              )}
            </Link>
          );
        })}

        {/* Admin Link if role === ADMIN */}
        {user.role === "ADMIN" && (
          <div className="pt-4 mt-2 border-t border-[#F1F5F9]">
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-purple-700">
              Administration
            </div>
            <Link
              href="/admin"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                pathname.startsWith("/admin")
                  ? "bg-purple-50 text-purple-700"
                  : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              }`}
            >
              <ShieldAlert className="w-4 h-4 text-purple-600" />
              <span>Admin Verification</span>
            </Link>
          </div>
        )}
      </div>

      {/* User Profile Footer Card */}
      <div className="p-3 border-t border-[#F1F5F9] bg-[#F8FAFC]/50">
        <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#E2E8F0]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0 overflow-hidden">
              {user.image ? (
                <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                user.name.charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#0F172A] truncate flex items-center gap-1">
                <span className="truncate">{user.name}</span>
                {user.verificationStatus === "VERIFIED" && (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#059669] flex-shrink-0" />
                )}
              </div>
              <div className="text-[10px] text-[#64748B] truncate">
                {user.role === "ADMIN" ? "Admin" : "Abuja Member"}
              </div>
            </div>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            title="Sign out"
            className="p-1.5 text-[#94A3B8] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
