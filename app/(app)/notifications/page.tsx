"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  Sparkles,
  MessageSquare,
  CalendarCheck,
  ShieldCheck,
  FileText,
  Clock,
  Check,
  ArrowRight
} from "lucide-react";

interface NotificationRecord {
  id: string;
  type: string;
  title: string;
  body: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications");
      const json = await res.json();
      if (res.ok) {
        setNotifications(json.notifications || []);
        setUnreadCount(json.unreadCount || 0);
      }
    } catch (err) {
      console.error("Load notifications error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await fetch("/api/notifications");
        const json = await res.json();
        if (mounted && res.ok) {
          setNotifications(json.notifications || []);
          setUnreadCount(json.unreadCount || 0);
        }
      } catch (err) {
        console.error("Load notifications error:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllAsRead: true }),
      });
      loadNotifications();
    } catch (err) {
      console.error("Mark all read error:", err);
    }
  };

  const handleMarkOneRead = async (id: string) => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: id }),
      });
      loadNotifications();
    } catch (err) {
      console.error("Mark read error:", err);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "HIGH_MATCH":
        return <Sparkles className="w-4 h-4 text-[#059669]" />;
      case "NEW_MESSAGE":
        return <MessageSquare className="w-4 h-4 text-blue-500" />;
      case "MEETUP_PROPOSAL":
      case "MEETUP_UPDATE":
        return <CalendarCheck className="w-4 h-4 text-amber-500" />;
      case "VERIFICATION_UPDATE":
        return <ShieldCheck className="w-4 h-4 text-purple-500" />;
      case "AGREEMENT_UPDATE":
        return <FileText className="w-4 h-4 text-emerald-600" />;
      default:
        return <Bell className="w-4 h-4 text-[#64748B]" />;
    }
  };

  const filtered = notifications.filter((n) => {
    if (filter === "ALL") return true;
    if (filter === "UNREAD") return !n.isRead;
    return n.type === filter;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">
              Notifications
            </h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[11px] font-bold text-[#059669] border border-emerald-200">
                {unreadCount} New
              </span>
            )}
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Real-time alerts for high matches (&gt;75%), messages, meetup invites, and agreement updates.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] self-start sm:self-auto"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          { id: "ALL", label: "All" },
          { id: "UNREAD", label: "Unread" },
          { id: "HIGH_MATCH", label: "High Matches" },
          { id: "NEW_MESSAGE", label: "Messages" },
          { id: "MEETUP_PROPOSAL", label: "Meetups" },
          { id: "AGREEMENT_UPDATE", label: "Agreements" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id)}
            className={`px-3 py-1.5 rounded-xl font-semibold border transition-all ${
              filter === t.id
                ? "bg-[#059669] text-white border-[#059669]"
                : "bg-white border-[#CBD5E1] text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Notifications Feed */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-8 text-center text-xs text-[#64748B]">Loading notifications...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center space-y-2">
            <Bell className="w-8 h-8 text-[#94A3B8] mx-auto" />
            <h3 className="font-bold text-sm text-[#0F172A]">No Notifications</h3>
            <p className="text-xs text-[#64748B]">You&apos;re all caught up with your Abuja co-living activity!</p>
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => handleMarkOneRead(n.id)}
              className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                n.isRead
                  ? "bg-white border-[#E2E8F0] hover:border-emerald-200"
                  : "bg-emerald-50/40 border-emerald-200 shadow-xs"
              }`}
            >
              <div className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] shadow-xs flex-shrink-0">
                {getIcon(n.type)}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-xs text-[#0F172A] truncate">
                    {n.title}
                  </h4>
                  <span className="text-[10px] text-[#94A3B8] flex-shrink-0 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(n.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}</span>
                  </span>
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  {n.body}
                </p>
                {n.link && (
                  <Link
                    href={n.link}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#059669] hover:underline pt-1"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
