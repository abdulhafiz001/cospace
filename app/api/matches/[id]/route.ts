import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { calculateCompatibility, MatchableProfile } from "@/lib/matching";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: targetUserId } = await params;
    const userId = session.user.id;

    const [myProfile, targetProfile] = await Promise.all([
      prisma.flatmateProfile.findUnique({
        where: { userId },
        include: { user: true },
      }),
      prisma.flatmateProfile.findUnique({
        where: { userId: targetUserId },
        include: { user: true },
      }),
    ]);

    if (!myProfile || !targetProfile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const myMatchable: MatchableProfile = {
      ...myProfile,
      userId,
    } as MatchableProfile;

    const targetMatchable: MatchableProfile = {
      ...targetProfile,
      userId: targetUserId,
    } as MatchableProfile;

    const result = calculateCompatibility(myMatchable, targetMatchable);

    const isSaved = await prisma.savedMatch.findUnique({
      where: {
        userId_targetUserId: {
          userId,
          targetUserId,
        },
      },
    });

    return NextResponse.json({
      candidate: {
        userId: targetProfile.userId,
        name: targetProfile.user.name,
        email: targetProfile.user.email,
        image: targetProfile.user.image,
        verificationStatus: targetProfile.user.verificationStatus,
        age: targetProfile.age,
        gender: targetProfile.gender,
        genderPreference: targetProfile.genderPreference,
        religion: targetProfile.religion,
        religiousPreference: targetProfile.religiousPreference,
        occupation: targetProfile.occupation,
        occupationTitle: targetProfile.occupationTitle,
        bio: targetProfile.bio,
        primaryDistrict: targetProfile.primaryDistrict,
        preferredDistricts: targetProfile.preferredDistricts,
        budgetMin: targetProfile.budgetMin,
        budgetMax: targetProfile.budgetMax,
        moveInTimeline: targetProfile.moveInTimeline,
        cleanliness: targetProfile.cleanliness,
        sleepSchedule: targetProfile.sleepSchedule,
        workFromHomeDays: targetProfile.workFromHomeDays,
        guestPolicy: targetProfile.guestPolicy,
        smokingHabit: targetProfile.smokingHabit,
        acceptsSmokers: targetProfile.acceptsSmokers,
        drinkingHabit: targetProfile.drinkingHabit,
        noiseTolerance: targetProfile.noiseTolerance,
        hasPets: targetProfile.hasPets,
        acceptsPets: targetProfile.acceptsPets,
        hobbies: targetProfile.hobbies,
      },
      myProfile: {
        primaryDistrict: myProfile.primaryDistrict,
        budgetMin: myProfile.budgetMin,
        budgetMax: myProfile.budgetMax,
        cleanliness: myProfile.cleanliness,
        sleepSchedule: myProfile.sleepSchedule,
        workFromHomeDays: myProfile.workFromHomeDays,
        guestPolicy: myProfile.guestPolicy,
        smokingHabit: myProfile.smokingHabit,
        noiseTolerance: myProfile.noiseTolerance,
      },
      compatibility: result,
      isSaved: !!isSaved,
    });
  } catch (error) {
    console.error("GET /api/matches/[id] error:", error);
    return NextResponse.json({ error: "Failed to compute match breakdown" }, { status: 500 });
  }
}
