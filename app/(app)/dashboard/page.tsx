import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const profile = await prisma.flatmateProfile.findUnique({
    where: { userId: session.user.id },
    select: {
      primaryDistrict: true,
      budgetMin: true,
      budgetMax: true,
    },
  });

  if (!profile) {
    redirect("/onboarding");
  }

  return (
    <DashboardClient
      initialPrimaryDistrict={profile.primaryDistrict}
      initialBudgetMin={profile.budgetMin}
      initialBudgetMax={profile.budgetMax}
    />
  );
}
