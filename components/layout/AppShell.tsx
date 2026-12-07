"use client";

import React from "react";
import Sidebar from "./Sidebar";
import MobileNav from "./MobileNav";

interface AppShellProps {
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
  children: React.ReactNode;
}

export default function AppShell({
  user,
  unreadMessagesCount = 0,
  unreadNotificationsCount = 0,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row">
      <Sidebar
        user={user}
        unreadMessagesCount={unreadMessagesCount}
        unreadNotificationsCount={unreadNotificationsCount}
      />
      <main className="flex-1 min-w-0 pb-16 md:pb-0 overflow-x-hidden">
        {children}
      </main>
      <MobileNav
        unreadMessagesCount={unreadMessagesCount}
        unreadNotificationsCount={unreadNotificationsCount}
      />
    </div>
  );
}
