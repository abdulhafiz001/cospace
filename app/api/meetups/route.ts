import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { meetupProposalSchema } from "@/lib/validations";
import { createNotification } from "@/lib/notifications";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const parsed = meetupProposalSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { conversationId, locationName, district, address, scheduledAt, notes } = parsed.data;

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation || (conversation.userOneId !== userId && conversation.userTwoId !== userId)) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const recipientId = conversation.userOneId === userId ? conversation.userTwoId : conversation.userOneId;

    const meetup = await prisma.meetupProposal.create({
      data: {
        conversationId,
        proposerId: userId,
        recipientId,
        locationName,
        district,
        address,
        scheduledAt: new Date(scheduledAt),
        notes,
        status: "PENDING",
      },
    });

    // Notify recipient
    await createNotification({
      userId: recipientId,
      type: "MEETUP_PROPOSAL",
      title: `Inspection / Meetup Proposed by ${session.user.name}`,
      body: `${locationName} (${district}) on ${new Date(scheduledAt).toLocaleDateString()}`,
      link: `/messages?with=${userId}`,
    });

    return NextResponse.json({ meetup });
  } catch (error) {
    console.error("POST /api/meetups error:", error);
    return NextResponse.json({ error: "Failed to propose meetup" }, { status: 500 });
  }
}
