import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { calculateCompatibility, MatchableProfile } from "@/lib/matching";

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);

    const districtFilter = searchParams.get("district");
    const minBudget = searchParams.get("minBudget") ? Number(searchParams.get("minBudget")) : null;
    const maxBudget = searchParams.get("maxBudget") ? Number(searchParams.get("maxBudget")) : null;
    const minMatch = searchParams.get("minMatch") ? Number(searchParams.get("minMatch")) : 50;
    const verifiedOnly = searchParams.get("verifiedOnly") === "true";

    // 1. Fetch current user's profile
    const myProfile = await prisma.flatmateProfile.findUnique({
      where: { userId },
      include: { user: true },
    });

    if (!myProfile) {
      return NextResponse.json(
        { error: "Complete onboarding first to discover matches", redirect: "/onboarding" },
        { status: 400 }
      );
    }

    const myMatchable: MatchableProfile = {
      ...myProfile,
      userId,
    } as MatchableProfile;

    // 2. Fetch user's saved matches set
    const savedRecords = await prisma.savedMatch.findMany({
      where: { userId },
      select: { targetUserId: true },
    });
    const savedSet = new Set(savedRecords.map((s) => s.targetUserId));

    // 3. Fetch all other non-admin flatmate profiles
    const candidates = await prisma.flatmateProfile.findMany({
      where: {
        userId: { not: userId },
        user: { role: "USER" },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            verificationStatus: true,
          },
        },
      },
    });

    // 4. Calculate compatibility for each candidate
    const matches = candidates
      .map((cand) => {
        const candMatchable: MatchableProfile = {
          ...cand,
          userId: cand.userId,
        } as MatchableProfile;

        const result = calculateCompatibility(myMatchable, candMatchable);

        return {
          userId: cand.userId,
          name: cand.user.name,
          image: cand.user.image,
          age: cand.age,
          gender: cand.gender,
          genderPreference: cand.genderPreference,
          religion: cand.religion,
          religiousPreference: cand.religiousPreference,
          occupation: cand.occupation,
          occupationTitle: cand.occupationTitle,
          primaryDistrict: cand.primaryDistrict,
          preferredDistricts: cand.preferredDistricts,
          budgetMin: cand.budgetMin,
          budgetMax: cand.budgetMax,
          cleanliness: cand.cleanliness,
          sleepSchedule: cand.sleepSchedule,
          workFromHomeDays: cand.workFromHomeDays,
          guestPolicy: cand.guestPolicy,
          smokingHabit: cand.smokingHabit,
          noiseTolerance: cand.noiseTolerance,
          hobbies: cand.hobbies,
          bio: cand.bio,
          verificationStatus: cand.user.verificationStatus,
          isSaved: savedSet.has(cand.userId),
          isCompatible: result.isCompatible,
          overallScore: result.overallScore,
          subScores: result.subScores,
          sharedHobbies: result.sharedHobbies,
          topReasons: result.topReasons,
          tradeoffs: result.tradeoffs,
        };
      })
      .filter((m) => {
        // Filter out hard dealbreakers & minimum match threshold
        if (!m.isCompatible || m.overallScore < minMatch) return false;

        // Query filters
        if (verifiedOnly && m.verificationStatus !== "VERIFIED") return false;
        if (districtFilter && districtFilter !== "ALL") {
          const matchPrimary = m.primaryDistrict.toLowerCase() === districtFilter.toLowerCase();
          const matchPreferred = m.preferredDistricts.some(
            (d) => d.toLowerCase() === districtFilter.toLowerCase()
          );
          if (!matchPrimary && !matchPreferred) return false;
        }
        if (minBudget && m.budgetMax < minBudget) return false;
        if (maxBudget && m.budgetMin > maxBudget) return false;

        return true;
      })
      .sort((a, b) => b.overallScore - a.overallScore);

    return NextResponse.json({
      matches,
      totalCount: matches.length,
      myDistrict: myProfile.primaryDistrict,
      myBudgetMin: myProfile.budgetMin,
      myBudgetMax: myProfile.budgetMax,
    });
  } catch (error) {
    console.error("GET /api/matches error:", error);
    return NextResponse.json({ error: "Failed to compute matches" }, { status: 500 });
  }
}
