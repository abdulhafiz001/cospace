import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createNotification } from "@/lib/notifications";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: agreementId } = await params;
    const userId = session.user.id;

    const agreement = await prisma.coLivingAgreement.findUnique({
      where: { id: agreementId },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            verificationStatus: true,
            profile: true,
          },
        },
        partner: {
          select: {
            id: true,
            name: true,
            email: true,
            verificationStatus: true,
            profile: true,
          },
        },
      },
    });

    if (!agreement || (agreement.creatorId !== userId && agreement.partnerId !== userId)) {
      return NextResponse.json({ error: "Agreement not found" }, { status: 404 });
    }

    return NextResponse.json({ agreement, currentUserId: userId });
  } catch (error) {
    console.error("GET agreement error:", error);
    return NextResponse.json({ error: "Failed to fetch agreement" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: agreementId } = await params;
    const userId = session.user.id;
    const body = await request.json();

    const agreement = await prisma.coLivingAgreement.findUnique({
      where: { id: agreementId },
    });

    if (!agreement || (agreement.creatorId !== userId && agreement.partnerId !== userId)) {
      return NextResponse.json({ error: "Agreement not found" }, { status: 404 });
    }

    const isCreator = agreement.creatorId === userId;
    const updateData: Record<string, unknown> = {};

    // Action: Mark as Agreed
    if (body.action === "MARK_AGREED") {
      if (isCreator) {
        updateData.creatorAgreedAt = new Date();
      } else {
        updateData.partnerAgreedAt = new Date();
      }

      // Check if both agreed
      const bothAgreed =
        (isCreator && agreement.partnerAgreedAt) ||
        (!isCreator && agreement.creatorAgreedAt);

      if (bothAgreed) {
        updateData.status = "AGREED";
      } else {
        updateData.status = "PENDING_CONFIRMATION";
      }

      const updated = await prisma.coLivingAgreement.update({
        where: { id: agreementId },
        data: updateData,
      });

      const notifyTarget = isCreator ? agreement.partnerId : agreement.creatorId;
      await createNotification({
        userId: notifyTarget,
        type: "AGREEMENT_UPDATE",
        title: `Agreement ${bothAgreed ? "Fully Finalized" : "Agreed by Flatmate"}`,
        body: `${session.user.name} marked the ${agreement.propertyTitle} co-living agreement as agreed.`,
        link: `/agreement/${agreementId}`,
      });

      return NextResponse.json({ agreement: updated });
    }

    // Otherwise update terms
    if (body.annualRentTotal !== undefined) updateData.annualRentTotal = Number(body.annualRentTotal);
    if (body.splitMode !== undefined) updateData.splitMode = body.splitMode;
    if (body.creatorSharePct !== undefined) updateData.creatorSharePct = Number(body.creatorSharePct);
    if (body.partnerSharePct !== undefined) updateData.partnerSharePct = Number(body.partnerSharePct);
    if (body.powerRule !== undefined) updateData.powerRule = body.powerRule;
    if (body.securityRule !== undefined) updateData.securityRule = body.securityRule;
    if (body.wasteRule !== undefined) updateData.wasteRule = body.wasteRule;
    if (body.quietHours !== undefined) updateData.quietHours = body.quietHours;
    if (body.guestRule !== undefined) updateData.guestRule = body.guestRule;
    if (body.cleaningRule !== undefined) updateData.cleaningRule = body.cleaningRule;

    // Reset agreement signatures upon modification
    updateData.creatorAgreedAt = isCreator ? new Date() : null;
    updateData.partnerAgreedAt = !isCreator ? new Date() : null;
    updateData.status = "DRAFT";

    const updated = await prisma.coLivingAgreement.update({
      where: { id: agreementId },
      data: updateData,
    });

    return NextResponse.json({ agreement: updated });
  } catch (error) {
    console.error("PATCH agreement error:", error);
    return NextResponse.json({ error: "Failed to update agreement" }, { status: 500 });
  }
}
