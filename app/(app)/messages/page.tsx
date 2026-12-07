"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  MessageSquare,
  Send,
  CalendarCheck,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Clock,
  MapPin,
  Check,
  X,
  FileText,
  ArrowLeft,
  ChevronRight
} from "lucide-react";
import { SAFE_MEETUP_LANDMARKS } from "@/lib/constants/abuja";

interface ConversationItem {
  id: string;
  otherUser: {
    id: string;
    name: string;
    image?: string | null;
    verificationStatus?: string;
    district: string;
    occupation: string;
  };
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

interface MessageItem {
  id: string;
  senderId: string;
  content: string;
  createdAt: string;
}

interface MeetupItem {
  id: string;
  locationName: string;
  district: string;
  scheduledAt: string;
  notes?: string | null;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED" | "COMPLETED";
  recipientId: string;
}

interface ActiveConversationData {
  conversationId: string;
  otherUser: {
    id: string;
    name: string;
    image?: string | null;
    verificationStatus?: string;
    profile?: { primaryDistrict?: string };
  };
  messages: MessageItem[];
  meetups: MeetupItem[];
}

function MessagesWorkspace() {
  const searchParams = useSearchParams();
  const targetWithUserId = searchParams.get("with");

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [currentUserVerification, setCurrentUserVerification] = useState<string>("VERIFIED");
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [activeData, setActiveData] = useState<ActiveConversationData | null>(null);
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  // Meetup modal state
  const [showMeetupModal, setShowMeetupModal] = useState(false);
  const [meetupLocation, setMeetupLocation] = useState(SAFE_MEETUP_LANDMARKS[0].name);
  const [meetupDistrict, setMeetupDistrict] = useState(SAFE_MEETUP_LANDMARKS[0].district);
  const [meetupDate, setMeetupDate] = useState("");
  const [meetupTime, setMeetupTime] = useState("14:00");
  const [meetupNotes, setMeetupNotes] = useState("Let's meet to verify flatmate compatibility and discuss room selection.");
  const [submittingMeetup, setSubmittingMeetup] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 1. Load all conversations
  const loadConversations = async () => {
    try {
      const res = await fetch("/api/conversations");
      const json = await res.json();
      if (res.ok) {
        if (json.currentUserVerificationStatus) {
          setCurrentUserVerification(json.currentUserVerificationStatus);
        }
        if (json.conversations) {
          setConversations(json.conversations);

          if (targetWithUserId && !activeConvId) {
            const existing = json.conversations.find((c: ConversationItem) => c.otherUser.id === targetWithUserId);
            if (existing) {
              setActiveConvId(existing.id);
            } else {
              const createRes = await fetch("/api/conversations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ targetUserId: targetWithUserId }),
              });
              const createJson = await createRes.json();
              if (createJson.conversationId) {
                setActiveConvId(createJson.conversationId);
                loadConversations();
              }
            }
          } else if (!activeConvId && json.conversations.length > 0 && typeof window !== "undefined" && window.innerWidth >= 768) {
            // Only auto-open first chat on desktop
            setActiveConvId(json.conversations[0].id);
          }
        }
      }
    } catch (err) {
      console.error("Failed to load conversations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, [targetWithUserId]);

  // 2. Poll active conversation every 3 seconds
  const loadActiveMessages = async () => {
    if (!activeConvId) return;
    try {
      const res = await fetch(`/api/conversations/${activeConvId}/messages`);
      const json = await res.json();
      if (res.ok) {
        setActiveData(json);
      }
    } catch (err) {
      console.error("Failed to load active messages:", err);
    }
  };

  useEffect(() => {
    if (!activeConvId) return;
    let mounted = true;
    const poll = async () => {
      try {
        const res = await fetch(`/api/conversations/${activeConvId}/messages`);
        const json = await res.json();
        if (mounted && res.ok) {
          setActiveData(json);
        }
      } catch (err) {
        console.error("Failed to load active messages:", err);
      }
    };
    poll();
    const interval = setInterval(poll, 3000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [activeConvId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeData?.messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeConvId || sending) return;

    setSending(true);
    const textToSend = messageText.trim();
    setMessageText("");

    try {
      const res = await fetch(`/api/conversations/${activeConvId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: textToSend }),
      });
      if (res.ok) {
        await loadActiveMessages();
        loadConversations();
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setSending(false);
    }
  };

  const handleProposeMeetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConvId || submittingMeetup) return;
    setSubmittingMeetup(true);

    const scheduledAt = new Date(`${meetupDate}T${meetupTime}`).toISOString();

    try {
      const res = await fetch("/api/meetups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeConvId,
          locationName: meetupLocation,
          district: meetupDistrict,
          scheduledAt,
          notes: meetupNotes,
        }),
      });

      if (res.ok) {
        setShowMeetupModal(false);
        await loadActiveMessages();
      } else {
        const json = await res.json();
        alert(json.error || "Failed to propose meetup");
      }
    } catch (err) {
      console.error("Propose meetup error:", err);
    } finally {
      setSubmittingMeetup(false);
    }
  };

  const handleUpdateMeetupStatus = async (meetupId: string, status: string) => {
    try {
      const res = await fetch(`/api/meetups/${meetupId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        loadActiveMessages();
      }
    } catch (err) {
      console.error("Update meetup status error:", err);
    }
  };

  // Verification Security Gate Check
  if (currentUserVerification !== "VERIFIED") {
    return (
      <div className="p-6 max-w-lg mx-auto min-h-[70vh] flex flex-col items-center justify-center text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-700 flex items-center justify-center shadow-sm">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#0F172A]">
            NIN Verification Required to Chat
          </h2>
          <p className="text-xs text-[#64748B] leading-relaxed">
            For the safety of our Abuja co-living community, all members must have their identity verified by an admin before sending messages or scheduling physical inspections.
          </p>
        </div>
        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
          Status:{" "}
          <strong className="uppercase">
            {currentUserVerification === "PENDING"
              ? "Under Review by Admin"
              : "Unverified ID"}
          </strong>
        </div>
        <Link
          href="/settings"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#059669] text-white font-semibold text-xs hover:bg-[#047857] shadow-sm shadow-emerald-600/20 transition-all"
        >
          <span>Submit ID in Settings</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] md:h-screen flex flex-col md:flex-row overflow-hidden bg-[#F8FAFC]">
      {/* Column 1: Conversations List */}
      <div
        className={`w-full md:w-80 bg-white border-r border-[#E2E8F0] flex flex-col flex-shrink-0 ${
          activeConvId ? "hidden md:flex" : "flex"
        }`}
      >
        <div className="p-4 border-b border-[#F1F5F9] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-sm text-[#0F172A]">Messages</h1>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[10px] font-bold text-[#059669]">
              {conversations.length}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#F8FAFC]">
          {loading ? (
            <div className="p-8 text-center text-xs text-[#64748B]">Loading messages...</div>
          ) : conversations.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <MessageSquare className="w-8 h-8 text-[#94A3B8] mx-auto" />
              <p className="text-xs text-[#64748B]">No active chats. Message a flatmate from the Discover feed!</p>
            </div>
          ) : (
            conversations.map((c) => {
              const isActive = c.id === activeConvId;
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveConvId(c.id)}
                  className={`w-full p-4 text-left flex items-start gap-3 transition-colors ${
                    isActive ? "bg-emerald-50/60 border-l-4 border-[#059669]" : "hover:bg-[#F8FAFC]"
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {c.otherUser.image ? (
                      <img src={c.otherUser.image} alt={c.otherUser.name} className="w-full h-full object-cover" />
                    ) : (
                      c.otherUser.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <div className="font-bold text-xs text-[#0F172A] truncate flex items-center gap-1">
                        <span>{c.otherUser.name}</span>
                        {c.otherUser.verificationStatus === "VERIFIED" && (
                          <ShieldCheck className="w-3.5 h-3.5 text-[#059669] flex-shrink-0" />
                        )}
                      </div>
                      <span className="text-[10px] text-[#94A3B8] flex-shrink-0">
                        {new Date(c.lastMessageAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#64748B] truncate">{c.lastMessage}</p>
                    <div className="text-[10px] text-[#059669] font-medium mt-1">
                      {c.otherUser.district}
                    </div>
                  </div>
                  {c.unreadCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-[#059669] text-white text-[10px] font-bold flex items-center justify-center">
                      {c.unreadCount}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Column 2: Chat Window */}
      {activeData ? (
        <div
          className={`flex-1 flex flex-col h-full bg-[#F8FAFC] overflow-hidden ${
            !activeConvId ? "hidden md:flex" : "flex"
          }`}
        >
          {/* Chat Header (Optimized for Mobile & Desktop) */}
          <div className="h-16 px-4 sm:px-6 bg-white border-b border-[#E2E8F0] flex items-center justify-between flex-shrink-0 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {/* Back to Conversations Button on Mobile */}
              <button
                type="button"
                onClick={() => setActiveConvId(null)}
                className="md:hidden p-1.5 -ml-1 text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] rounded-lg"
                title="Back to conversations"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              <div className="w-9 h-9 rounded-xl bg-[#059669] text-white font-bold text-xs flex items-center justify-center flex-shrink-0 overflow-hidden">
                {activeData.otherUser.image ? (
                  <img src={activeData.otherUser.image} alt={activeData.otherUser.name} className="w-full h-full object-cover" />
                ) : (
                  activeData.otherUser.name.charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-xs text-[#0F172A] flex items-center gap-1.5 truncate">
                  <span className="truncate">{activeData.otherUser.name}</span>
                  {activeData.otherUser.verificationStatus === "VERIFIED" && (
                    <span className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full bg-emerald-50 text-[10px] text-[#059669] font-bold border border-emerald-200">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Verified</span>
                    </span>
                  )}
                </div>
                <div className="text-[10px] sm:text-[11px] text-[#64748B] truncate">
                  {activeData.otherUser.profile?.primaryDistrict || "Abuja"}
                </div>
              </div>
            </div>

            {/* Header Actions (Draft Agreement & Schedule Meetup) */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
              <Link
                href={`/agreement?partnerId=${activeData.otherUser.id}`}
                className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-[11px] sm:text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                title="Draft Rent-Split Agreement"
              >
                <FileText className="w-3.5 h-3.5 text-[#059669]" />
                <span className="hidden sm:inline">Draft Agreement</span>
                <span className="sm:hidden">Agreement</span>
              </Link>
              <button
                onClick={() => setShowMeetupModal(true)}
                className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-[#059669] text-white text-[11px] sm:text-xs font-semibold hover:bg-[#047857] shadow-sm shadow-emerald-600/20 transition-all"
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Schedule Meetup</span>
                <span className="sm:hidden">Meetup</span>
              </button>
            </div>
          </div>

          {/* Anti-Scam Warning Banner */}
          <div className="px-4 sm:px-6 py-2 bg-[#FEF3C7] border-b border-[#FDE68A] flex items-center gap-2 text-[11px] sm:text-xs text-[#92400E]">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 text-[#D97706]" />
            <span className="line-clamp-2 sm:line-clamp-none">
              <strong>Safety Protocol:</strong> Never transfer caution or rent fees before physically inspecting the property together.
            </span>
          </div>

          {/* Messages & Meetup Stream */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {/* Display Meetup Proposals */}
            {activeData.meetups?.map((meetup) => (
              <div
                key={meetup.id}
                className="p-4 rounded-2xl bg-white border border-[#CBD5E1] shadow-sm max-w-md mx-auto space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                    <CalendarCheck className="w-4 h-4 text-[#059669]" />
                    <span>Physical Inspection / Meetup</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      meetup.status === "ACCEPTED"
                        ? "bg-emerald-50 text-[#059669] border border-emerald-200"
                        : meetup.status === "DECLINED"
                        ? "bg-red-50 text-red-700"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {meetup.status}
                  </span>
                </div>

                <div className="text-xs space-y-1 bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
                  <div className="flex items-center gap-1.5 font-bold text-[#0F172A]">
                    <MapPin className="w-3.5 h-3.5 text-[#059669]" />
                    <span>{meetup.locationName}</span>
                  </div>
                  <div className="text-[#64748B]">District: {meetup.district}</div>
                  <div className="text-[#64748B] flex items-center gap-1.5 pt-0.5">
                    <Clock className="w-3.5 h-3.5 text-[#059669]" />
                    <span>{new Date(meetup.scheduledAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</span>
                  </div>
                  {meetup.notes && (
                    <div className="pt-1.5 text-[#475569] italic border-t border-[#E2E8F0]">
                      &ldquo;{meetup.notes}&rdquo;
                    </div>
                  )}
                </div>

                {meetup.status === "PENDING" && meetup.recipientId === activeData.otherUser.id && (
                  <div className="text-[11px] text-[#64748B] italic">
                    Waiting for {activeData.otherUser.name} to confirm this meetup...
                  </div>
                )}

                {meetup.status === "PENDING" && meetup.recipientId !== activeData.otherUser.id && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => handleUpdateMeetupStatus(meetup.id, "ACCEPTED")}
                      className="flex-1 py-1.5 px-3 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] flex items-center justify-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Accept Inspection</span>
                    </button>
                    <button
                      onClick={() => handleUpdateMeetupStatus(meetup.id, "DECLINED")}
                      className="py-1.5 px-3 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Decline</span>
                    </button>
                  </div>
                )}
              </div>
            ))}

            {/* Message Bubbles */}
            {activeData.messages?.map((msg) => {
              const isMine = msg.senderId !== activeData.otherUser.id;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-3 sm:p-3.5 text-xs shadow-sm ${
                      isMine
                        ? "bg-[#059669] text-white rounded-br-none"
                        : "bg-white text-[#0F172A] border border-[#E2E8F0] rounded-bl-none"
                    }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    <div
                      className={`text-[9px] mt-1 text-right ${
                        isMine ? "text-emerald-100" : "text-[#94A3B8]"
                      }`}
                    >
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Box */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 sm:p-4 bg-white border-t border-[#E2E8F0] flex items-center gap-2 flex-shrink-0"
          >
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 px-3.5 sm:px-4 py-2 sm:py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-xs text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#059669]"
            />
            <button
              type="submit"
              disabled={!messageText.trim() || sending}
              className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#059669] text-white font-semibold text-xs hover:bg-[#047857] flex items-center gap-1.5 transition-all disabled:opacity-50 flex-shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="flex-1 hidden md:flex items-center justify-center p-8 text-center text-xs text-[#64748B]">
          Select a conversation from the left to start messaging.
        </div>
      )}

      {/* Schedule Meetup Modal */}
      {showMeetupModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xl max-w-lg w-full p-6 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-[#059669]" />
                <h3 className="font-bold text-sm text-[#0F172A]">Schedule Physical Inspection</h3>
              </div>
              <button
                onClick={() => setShowMeetupModal(false)}
                className="text-[#94A3B8] hover:text-[#0F172A]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleProposeMeetup} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">
                  Safe Public Abuja Landmark
                </label>
                <select
                  value={meetupLocation}
                  onChange={(e) => {
                    setMeetupLocation(e.target.value);
                    const selected = SAFE_MEETUP_LANDMARKS.find((l) => l.name === e.target.value);
                    if (selected) setMeetupDistrict(selected.district);
                  }}
                  className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
                >
                  {SAFE_MEETUP_LANDMARKS.map((l) => (
                    <option key={l.id} value={l.name}>
                      {l.name} • {l.district} ({l.verificationBadge})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={meetupDate}
                    onChange={(e) => setMeetupDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0F172A] mb-1">Time</label>
                  <input
                    type="time"
                    required
                    value={meetupTime}
                    onChange={(e) => setMeetupTime(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#0F172A] mb-1">Meeting Purpose &amp; Notes</label>
                <textarea
                  rows={2}
                  value={meetupNotes}
                  onChange={(e) => setMeetupNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC]"
                />
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 text-[11px] text-[#065F46] border border-emerald-100">
                Meetups should always occur in daylit, CCTV-monitored Abuja commercial areas before any co-living lease commitments are made.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F1F5F9]">
                <button
                  type="button"
                  onClick={() => setShowMeetupModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-[#0F172A] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingMeetup}
                  className="px-5 py-2 rounded-xl bg-[#059669] text-white font-semibold hover:bg-[#047857]"
                >
                  {submittingMeetup ? "Sending Invite..." : "Send Inspection Invite"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-[#64748B]">Loading Messages...</div>}>
      <MessagesWorkspace />
    </Suspense>
  );
}
