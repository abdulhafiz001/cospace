"use server";

import crypto from "crypto";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { fullOnboardingSchema } from "@/lib/validations";
import { calculateCompatibility, MatchableProfile } from "@/lib/matching";
import { createNotification } from "@/lib/notifications";
import { revalidatePath } from "next/cache";

export async function saveOnboardingProfile(rawData: unknown) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized. Please sign in." };
    }

    const userId = session.user.id;
    const parsed = fullOnboardingSchema.safeParse(rawData);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0].message };
    }

    const data = parsed.data;

    // 1. Upsert FlatmateProfile
    const profile = await prisma.flatmateProfile.upsert({
      where: { userId },
      update: {
        city: data.city,
        primaryDistrict: data.primaryDistrict,
        preferredDistricts: data.preferredDistricts,
        budgetMin: data.budgetMin,
        budgetMax: data.budgetMax,
        moveInTimeline: data.moveInTimeline,
        age: data.age,
        gender: data.gender,
        genderPreference: data.genderPreference,
        religion: data.religion,
        religiousPreference: data.religiousPreference,
        occupation: data.occupation,
        occupationTitle: data.occupationTitle,
        bio: data.bio,
        cleanliness: data.cleanliness,
        sleepSchedule: data.sleepSchedule,
        workFromHomeDays: data.workFromHomeDays,
        guestPolicy: data.guestPolicy,
        smokingHabit: data.smokingHabit,
        acceptsSmokers: data.acceptsSmokers,
        drinkingHabit: data.drinkingHabit,
        noiseTolerance: data.noiseTolerance,
        hasPets: data.hasPets,
        acceptsPets: data.acceptsPets,
        hobbies: data.hobbies,
      },
      create: {
        userId,
        city: data.city,
        primaryDistrict: data.primaryDistrict,
        preferredDistricts: data.preferredDistricts,
        budgetMin: data.budgetMin,
        budgetMax: data.budgetMax,
        moveInTimeline: data.moveInTimeline,
        age: data.age,
        gender: data.gender,
        genderPreference: data.genderPreference,
        religion: data.religion,
        religiousPreference: data.religiousPreference,
        occupation: data.occupation,
        occupationTitle: data.occupationTitle,
        bio: data.bio,
        cleanliness: data.cleanliness,
        sleepSchedule: data.sleepSchedule,
        workFromHomeDays: data.workFromHomeDays,
        guestPolicy: data.guestPolicy,
        smokingHabit: data.smokingHabit,
        acceptsSmokers: data.acceptsSmokers,
        drinkingHabit: data.drinkingHabit,
        noiseTolerance: data.noiseTolerance,
        hasPets: data.hasPets,
        acceptsPets: data.acceptsPets,
        hobbies: data.hobbies,
      },
    });

    // 2. Handle optional ID / NIN Verification submission
    const currentStatus = (session.user as { verificationStatus?: string }).verificationStatus;
    let verificationStatus: "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED" =
      (currentStatus as "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED") || "UNVERIFIED";

    if (data.idNumber && data.idType) {
      const cleanId = data.idNumber.trim();
      const last4 = cleanId.slice(-4);
      const hash = crypto.createHash("sha256").update(cleanId).digest("hex");

      await prisma.verificationRequest.create({
        data: {
          userId,
          idType: data.idType,
          idNumberLast4: last4,
          idNumberHash: hash,
          documentUrl: data.documentUrl,
          status: "PENDING",
        },
      });

      verificationStatus = "PENDING";
    }

    // 3. Mark User onboarding completed & save profile image if uploaded
    await prisma.user.update({
      where: { id: userId },
      data: {
        onboardingCompleted: true,
        verificationStatus,
        ...(data.image ? { image: data.image } : {}),
      },
    });

    // 4. Calculate initial high matches (>75%) against existing profiles
    const otherProfiles = await prisma.flatmateProfile.findMany({
      where: { userId: { not: userId } },
      include: { user: { select: { id: true, name: true } } },
    });

    const myMatchable: MatchableProfile = {
      ...profile,
      userId,
    } as MatchableProfile;

    let highMatchCount = 0;
    for (const other of otherProfiles) {
      const matchResult = calculateCompatibility(myMatchable, other as unknown as MatchableProfile);
      if (matchResult.isCompatible && matchResult.overallScore >= 75) {
        highMatchCount++;
        // Notify both parties of high compatibility
        await createNotification({
          userId,
          type: "HIGH_MATCH",
          title: `High Match Alert: ${matchResult.overallScore}% with ${other.user.name}`,
          body: `You and ${other.user.name} have aligned budgets in ${other.primaryDistrict} and shared lifestyle habits!`,
          link: `/matches/${other.userId}`,
        });

        await createNotification({
          userId: other.userId,
          type: "HIGH_MATCH",
          title: `New High Match Alert: ${matchResult.overallScore}% Compatibility`,
          body: `A new compatible flatmate in ${profile.primaryDistrict} just joined CoSpace!`,
          link: `/matches/${userId}`,
        });
      }
    }

    revalidatePath("/dashboard");
    revalidatePath("/matches");
    return { success: true, highMatchCount };
  } catch (error) {
    console.error("Save onboarding profile error:", error);
    return { success: false, error: "Failed to save profile" };
  }
}
