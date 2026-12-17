import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const session = await auth();
    const userRole = (session?.user as { role?: string })?.role;
    if (!session?.user?.id || userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim().toLowerCase();
    const roleFilter = searchParams.get("role");
    const statusFilter = searchParams.get("status");

    const users = await prisma.user.findMany({
      where: {
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
                { profile: { primaryDistrict: { contains: search, mode: "insensitive" } } },
              ],
            }
          : {}),
        ...(roleFilter && roleFilter !== "ALL" ? { role: roleFilter as "USER" | "ADMIN" } : {}),
        ...(statusFilter && statusFilter !== "ALL"
          ? { verificationStatus: statusFilter as "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED" }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        image: true,
        phone: true,
        role: true,
        verificationStatus: true,
        onboardingCompleted: true,
        createdAt: true,
        updatedAt: true,
        profile: true,
        verificationRequests: {
          orderBy: { submittedAt: "desc" },
          take: 1,
        },
        _count: {
          select: {
            sentMessages: true,
            proposedMeetups: true,
            createdAgreements: true,
            partnerAgreements: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error("GET /api/admin/users error:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await auth();
    const userRole = (session?.user as { role?: string })?.role;
    if (!session?.user?.id || userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    // Prevent deleting oneself
    if (userId === session.user.id) {
      return NextResponse.json({ error: "You cannot delete your own admin account" }, { status: 400 });
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/users error:", error);
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
}
