import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { agreementSchema } from "@/lib/validations";
import { createNotification } from "@/lib/notifications";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const agreements = await prisma.coLivingAgreement.findMany({
      where: {
        OR: [{ creatorId: userId }, { partnerId: userId }],
      },
      include: {
        creator: { select: { id: true, name: true, verificationStatus: true } },
        partner: { select: { id: true, name: true, verificationStatus: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ agreements });
  } catch (error) {
    console.error("GET /api/agreements error:", error);
    return NextResponse.json({ error: "Failed to fetch agreements" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const parsed = agreementSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const data = parsed.data;

    const agreement = await prisma.coLivingAgreement.create({
      data: {
        creatorId: userId,
        partnerId: data.partnerId,
        propertyTitle: data.propertyTitle,
        district: data.district,
        propertyAddress: data.propertyAddress,
        annualRentTotal: data.annualRentTotal,
        splitMode: data.splitMode,
        creatorSharePct: data.creatorSharePct,
        partnerSharePct: data.partnerSharePct,
        powerRule: data.powerRule,
        securityRule: data.securityRule,
        wasteRule: data.wasteRule,
        quietHours: data.quietHours,
        guestRule: data.guestRule,
        cleaningRule: data.cleaningRule,
        creatorAgreedAt: new Date(),
        status: "PENDING_CONFIRMATION",
      },
    });

    await createNotification({
      userId: data.partnerId,
      type: "AGREEMENT_UPDATE",
      title: `Co-Living Agreement Drafted by ${session.user.name}`,
      body: `${data.propertyTitle} (${data.district}) - Review rent split and utility terms.`,
      link: `/agreement/${agreement.id}`,
    });

    return NextResponse.json({ agreementId: agreement.id });
  } catch (error) {
    console.error("POST /api/agreements error:", error);
    return NextResponse.json({ error: "Failed to create agreement" }, { status: 500 });
  }
}
