"use server";

import crypto from "crypto";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export async function updateProfileSettings(data: {
  name: string;
  phone?: string;
  bio?: string;
  image?: string;
  religion?: "ISLAM" | "CHRISTIANITY" | "TRADITIONAL" | "OTHER" | "PREFER_NOT_TO_SAY";
  religiousPreference?: "OPEN_TO_ALL" | "SAME_FAITH_ONLY" | "DO_NOT_MIND";
  cleanliness: number;
  sleepSchedule: "EARLY_BIRD" | "BALANCED" | "NIGHT_OWL";
  workFromHomeDays: number;
  guestPolicy: "NO_GUESTS" | "OCCASIONAL" | "FREQUENT" | "OVERNIGHT_OK";
  noiseTolerance: number;
  hobbies: string[];
  budgetMin: number;
  budgetMax: number;
  primaryDistrict: string;
  preferredDistricts: string[];
}) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }
    const userId = session.user.id;

    await prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        phone: data.phone,
        ...(data.image ? { image: data.image } : {}),
      },
    });

    await prisma.flatmateProfile.update({
      where: { userId },
      data: {
        bio: data.bio,
        cleanliness: data.cleanliness,
        sleepSchedule: data.sleepSchedule,
        workFromHomeDays: data.workFromHomeDays,
        guestPolicy: data.guestPolicy,
        noiseTolerance: data.noiseTolerance,
        hobbies: data.hobbies,
        budgetMin: data.budgetMin,
        budgetMax: data.budgetMax,
        primaryDistrict: data.primaryDistrict,
        preferredDistricts: data.preferredDistricts,
        ...(data.religion ? { religion: data.religion } : {}),
        ...(data.religiousPreference ? { religiousPreference: data.religiousPreference } : {}),
      },
    });

    revalidatePath("/settings");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Update profile settings error:", error);
    return { success: false, error: "Failed to update profile settings" };
  }
}

export async function changePassword(data: { currentPassword: string; newPassword: string }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    if (!data.newPassword || data.newPassword.length < 6) {
      return { success: false, error: "New password must be at least 6 characters" };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user || !user.passwordHash) {
      return { success: false, error: "User password not set" };
    }

    const isValid = await bcrypt.compare(data.currentPassword, user.passwordHash);
    if (!isValid) {
      return { success: false, error: "Current password is incorrect" };
    }

    const newHash = await bcrypt.hash(data.newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newHash },
    });

    return { success: true };
  } catch (error) {
    console.error("Change password error:", error);
    return { success: false, error: "Failed to change password" };
  }
}

export async function submitVerification(data: { idType: string; idNumber: string; documentUrl?: string }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }
    const userId = session.user.id;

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

    await prisma.user.update({
      where: { id: userId },
      data: { verificationStatus: "PENDING" },
    });

    revalidatePath("/settings");
    return { success: true };
  } catch (error) {
    console.error("Submit verification error:", error);
    return { success: false, error: "Failed to submit verification request" };
  }
}
