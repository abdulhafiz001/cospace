import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createNotification } from "@/lib/notifications";
import { sendVerificationStatusEmail } from "@/lib/email";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const userRole = (session?.user as { role?: string })?.role;
    if (!session?.user?.id || userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 });
    }

    const { id: requestId } = await params;
    const adminId = session.user.id;
    const { action, reviewerNote } = await request.json(); // "APPROVE" | "REJECT"

    if (!["APPROVE", "REJECT"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const verificationReq = await prisma.verificationRequest.findUnique({
      where: { id: requestId },
      include: { user: true },
    });

    if (!verificationReq) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    const newStatus: "VERIFIED" | "REJECTED" = action === "APPROVE" ? "VERIFIED" : "REJECTED";

    await prisma.verificationRequest.update({
      where: { id: requestId },
      data: {
        status: newStatus,
        reviewerId: adminId,
        reviewerNote: reviewerNote || null,
        reviewedAt: new Date(),
      },
    });

    await prisma.user.update({
      where: { id: verificationReq.userId },
      data: { verificationStatus: newStatus },
    });

    // In-app notification
    await createNotification({
      userId: verificationReq.userId,
      type: "VERIFICATION_UPDATE",
      title: action === "APPROVE" ? "Identity Verified Successfully!" : "ID Verification Update",
      body:
        action === "APPROVE"
          ? "Your NIN / Government ID has been approved. You now display a verified trust badge on CoSpace!"
          : reviewerNote || "Your verification could not be approved. Please review your details in Settings.",
      link: "/settings",
    });

    // Email notification
    if (verificationReq.user?.email) {
      await sendVerificationStatusEmail({
        to: verificationReq.user.email,
        name: verificationReq.user.name,
        approved: action === "APPROVE",
        reason: reviewerNote,
      });
    }

    return NextResponse.json({ success: true, status: newStatus });
  } catch (error) {
    console.error("PATCH /api/admin/verifications/[id] error:", error);
    return NextResponse.json({ error: "Failed to process verification" }, { status: 500 });
  }
}
