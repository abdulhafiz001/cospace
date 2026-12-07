import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createNotification } from "@/lib/notifications";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: meetupId } = await params;
    const userId = session.user.id;
    const { status } = await request.json();

    const validStatuses = ["ACCEPTED", "DECLINED", "CANCELLED", "COMPLETED"] as const;
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const meetup = await prisma.meetupProposal.findUnique({
      where: { id: meetupId },
    });

    if (!meetup || (meetup.proposerId !== userId && meetup.recipientId !== userId)) {
      return NextResponse.json({ error: "Meetup not found" }, { status: 404 });
    }

    const updated = await prisma.meetupProposal.update({
      where: { id: meetupId },
      data: { status },
    });

    // Notify the other party
    const notifyTarget = meetup.proposerId === userId ? meetup.recipientId : meetup.proposerId;
    await createNotification({
      userId: notifyTarget,
      type: "MEETUP_UPDATE",
      title: `Meetup ${status.toLowerCase()} by ${session.user.name}`,
      body: `Location: ${meetup.locationName}`,
      link: `/messages?with=${userId}`,
    });

    return NextResponse.json({ meetup: updated });
  } catch (error) {
    console.error("PATCH /api/meetups/[id] error:", error);
    return NextResponse.json({ error: "Failed to update meetup" }, { status: 500 });
  }
}
