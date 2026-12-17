"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function toggleSavedMatch(targetUserId: string, cachedScore: number = 0) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const userId = session.user.id;
    const existing = await prisma.savedMatch.findUnique({
      where: {
        userId_targetUserId: {
          userId,
          targetUserId,
        },
      },
    });

    if (existing) {
      await prisma.savedMatch.delete({
        where: { id: existing.id },
      });
      revalidatePath("/saved");
      revalidatePath("/dashboard");
      return { success: true, saved: false };
    } else {
      await prisma.savedMatch.create({
        data: {
          userId,
          targetUserId,
          cachedScore,
        },
      });
      revalidatePath("/saved");
      revalidatePath("/dashboard");
      return { success: true, saved: true };
    }
  } catch (error) {
    console.error("Toggle saved match error:", error);
    return { success: false, error: "Failed to update saved match" };
  }
}

export async function updateSavedNotes(savedMatchId: string, notes: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    await prisma.savedMatch.updateMany({
      where: { id: savedMatchId, userId: session.user.id },
      data: { notes },
    });

    revalidatePath("/saved");
    return { success: true };
  } catch (error) {
    console.error("Update saved notes error:", error);
    return { success: false, error: "Failed to update notes" };
  }
}
