"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Bookmark, MessageSquare, Bell, Settings } from "lucide-react";

interface MobileNavProps {
  unreadMessagesCount?: number;
  unreadNotificationsCount?: number;
}

export default function MobileNav({
  unreadMessagesCount = 0,
  unreadNotificationsCount = 0,
}: MobileNavProps) {
  const pathname = usePathname();

  const navItems = [
    {
      name: "Discover",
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
      name: "Chat",
      href: "/messages",
      icon: MessageSquare,
      active: pathname.startsWith("/messages"),
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : null,
    },
    {
      name: "Alerts",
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
    <nav className="stitch-mobilenav md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] px-3 py-1.5 flex items-center justify-around">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.name}
            href={item.href}
            className={`flex flex-col items-center py-1 px-2.5 rounded-lg text-[10px] font-semibold transition-all relative ${
              item.active ? "text-[#059669]" : "text-[#64748B]"
            }`}
          >
            <div className="relative">
              <Icon className="w-5 h-5 mb-0.5" />
              {item.badge && (
                <span className="absolute -top-1 -right-2 w-4 h-4 bg-[#059669] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </div>
            <span>{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
