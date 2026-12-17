import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    const userRole = (session?.user as { role?: string })?.role;
    if (!session?.user?.id || userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const [
      totalUsers,
      verifiedUsers,
      pendingVerifications,
      scheduledMeetups,
      agreedAgreements,
      profiles,
      pendingRequests,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "USER" } }),
      prisma.user.count({ where: { role: "USER", verificationStatus: "VERIFIED" } }),
      prisma.verificationRequest.count({ where: { status: "PENDING", user: { role: "USER" } } }),
      prisma.meetupProposal.count({ where: { status: { in: ["PENDING", "ACCEPTED"] } } }),
      prisma.coLivingAgreement.count({ where: { status: "AGREED" } }),
      prisma.flatmateProfile.findMany({
        where: { user: { role: "USER" } },
        select: {
          primaryDistrict: true,
          budgetMin: true,
          budgetMax: true,
        },
      }),
      prisma.verificationRequest.findMany({
        where: { status: "PENDING", user: { role: "USER" } },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              createdAt: true,
            },
          },
        },
        orderBy: { submittedAt: "desc" },
      }),
    ]);

    // Compute District Demand & Average Budget Breakdown
    const districtMap: Record<string, { count: number; totalBudget: number }> = {};
    profiles.forEach((p) => {
      const d = p.primaryDistrict || "Other";
      if (!districtMap[d]) {
        districtMap[d] = { count: 0, totalBudget: 0 };
      }
      districtMap[d].count += 1;
      districtMap[d].totalBudget += (p.budgetMin + p.budgetMax) / 2;
    });

    const districtStats = Object.entries(districtMap)
      .map(([district, data]) => ({
        district,
        userCount: data.count,
        avgBudget: Math.round(data.totalBudget / data.count),
      }))
      .sort((a, b) => b.userCount - a.userCount);

    return NextResponse.json({
      kpis: {
        totalUsers,
        verifiedUsers,
        pendingVerifications,
        scheduledMeetups,
        agreedAgreements,
      },
      districtStats,
      pendingRequests,
    });
  } catch (error) {
    console.error("GET /api/admin/analytics error:", error);
    return NextResponse.json({ error: "Failed to load admin analytics" }, { status: 500 });
  }
}
