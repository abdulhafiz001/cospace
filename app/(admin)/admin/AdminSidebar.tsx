"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  BarChart3,
  ShieldCheck,
  Users,
  Shield,
  LogOut,
  ExternalLink,
} from "lucide-react";

interface AdminSidebarProps {
  user: {
    id?: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export default function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname();

  const navLinks = [
    {
      name: "Analytics & Stats",
      href: "/admin",
      icon: BarChart3,
      exact: true,
      active: pathname === "/admin",
    },
    {
      name: "Identity Verification",
      href: "/admin/verifications",
      icon: ShieldCheck,
      active: pathname.startsWith("/admin/verifications"),
    },
    {
      name: "Manage Users",
      href: "/admin/users",
      icon: Users,
      active: pathname.startsWith("/admin/users"),
    },
    {
      name: "Admins & Security",
      href: "/admin/admins",
      icon: Shield,
      active: pathname.startsWith("/admin/admins"),
    },
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col flex-shrink-0 select-none">
      {/* Brand Header */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800">
        <Link href="/admin" className="flex items-center gap-2.5">
          <Image
            src="/images/cospace-icon-logo.png"
            alt="CoSpace Admin"
            width={32}
            height={32}
            className="w-8 h-8 rounded-xl object-contain"
          />
          <div>
            <div className="font-black text-sm tracking-tight text-white">
              Co<span className="text-emerald-400">Space</span>
            </div>
            <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider -mt-0.5">
              Admin Console
            </div>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Management
        </div>
        {navLinks.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                link.active
                  ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/30"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <Icon className={`w-4 h-4 ${link.active ? "text-emerald-400" : "text-slate-500"}`} />
              <span>{link.name}</span>
            </Link>
          );
        })}

        <div className="pt-4 mt-2 border-t border-slate-800/80">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Platform Portal
          </div>
          <Link
            href="/dashboard"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          >
            <span>View User App</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
          </Link>
        </div>
      </div>

      {/* Profile & Sign Out Footer */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-800/60 border border-slate-700/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0 overflow-hidden">
              {user.image ? (
                <img src={user.image} alt={user.name || "Admin"} className="w-full h-full object-cover" />
              ) : (
                user.name ? user.name.charAt(0).toUpperCase() : "A"
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">
                {user.name || "Administrator"}
              </div>
              <div className="text-[10px] text-emerald-400 truncate">
                Super Admin
              </div>
            </div>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            title="Sign out of Admin Console"
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-950/40 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
