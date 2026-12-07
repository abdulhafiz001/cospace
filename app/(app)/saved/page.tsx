import React from "react";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  Bookmark,
  Compass,
  MapPin,
  Coins,
  ShieldCheck,
  MessageSquare,
  FileText,
  ArrowRight,
} from "lucide-react";
import MatchScoreBadge from "@/components/matching/MatchScoreBadge";
import { formatNaira } from "@/lib/constants/abuja";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function SavedPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const userId = session.user.id;

  const savedList = await prisma.savedMatch.findMany({
    where: { userId },
    include: {
      targetUser: {
        include: {
          profile: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">
              Saved Matches
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[11px] font-bold text-[#059669] border border-emerald-200">
              {savedList.length} Flatmate{savedList.length === 1 ? "" : "s"}
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Shortlist candidates you want to message, schedule inspections with, or compare.
          </p>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] transition-all self-start sm:self-auto shadow-sm shadow-emerald-600/20"
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Discover More Matches</span>
        </Link>
      </div>

      {savedList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center space-y-3">
          <div className="w-12 h-12 bg-emerald-50 text-[#059669] rounded-2xl flex items-center justify-center mx-auto">
            <Bookmark className="w-6 h-6" />
          </div>
          <h2 className="font-bold text-[#0F172A] text-sm">No Saved Flatmates Yet</h2>
          <p className="text-xs text-[#64748B] max-w-sm mx-auto">
            Click the bookmark icon on any flatmate card in the Discover feed to save them here for quick comparison.
          </p>
          <Link
            href="/dashboard"
            className="inline-block mt-2 px-4 py-2 rounded-xl bg-emerald-50 text-[#059669] font-bold text-xs hover:bg-emerald-100 transition-colors"
          >
            Explore Abuja Matches
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {savedList.map((item) => {
            const profile = item.targetUser.profile;
            if (!profile) return null;

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm hover:border-emerald-200 transition-all p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#059669]/10 text-[#059669] font-bold flex items-center justify-center">
                        {item.targetUser.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 font-bold text-sm text-[#0F172A]">
                          <span>{item.targetUser.name}</span>
                          {item.targetUser.verificationStatus === "VERIFIED" && (
                            <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                          )}
                        </div>
                        <p className="text-xs text-[#64748B]">
                          {profile.occupationTitle || profile.occupation.replace("_", " ")}
                        </p>
                      </div>
                    </div>

                    <MatchScoreBadge score={item.cachedScore} size="sm" />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded-lg bg-[#F8FAFC] border border-[#F1F5F9] flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-[#059669]" />
                      <span className="truncate">{profile.primaryDistrict}</span>
                    </div>
                    <div className="p-2 rounded-lg bg-[#F8FAFC] border border-[#F1F5F9] flex items-center gap-1.5">
                      <Coins className="w-3 h-3 text-[#059669]" />
                      <span className="truncate">{formatNaira(profile.budgetMax)} / yr</span>
                    </div>
                  </div>

                  <div className="text-xs text-[#64748B] space-y-1">
                    <div>
                      Cleanliness: <span className="font-semibold text-[#0F172A]">{profile.cleanliness}/5</span>
                    </div>
                    <div>
                      Sleep: <span className="font-semibold text-[#0F172A]">{profile.sleepSchedule.replace("_", " ")}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                  <Link
                    href={`/messages?with=${item.targetUserId}`}
                    className="p-2 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569] hover:text-[#059669] hover:bg-emerald-50 transition-colors"
                    title="Send Message"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </Link>

                  <Link
                    href={`/agreement?partnerId=${item.targetUserId}`}
                    className="p-2 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569] hover:text-[#059669] hover:bg-emerald-50 transition-colors"
                    title="Draft Agreement"
                  >
                    <FileText className="w-4 h-4" />
                  </Link>

                  <Link
                    href={`/matches/${item.targetUserId}`}
                    className="flex-1 py-1.5 px-3 rounded-xl bg-[#059669] text-white text-xs font-semibold hover:bg-[#047857] flex items-center justify-center gap-1 transition-all"
                  >
                    <span>View Match</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
