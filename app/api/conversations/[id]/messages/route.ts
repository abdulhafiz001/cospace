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

    const { id: conversationId } = await params;
    const userId = session.user.id;

    // Verify participant
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        userOne: { select: { id: true, name: true, verificationStatus: true, profile: true } },
        userTwo: { select: { id: true, name: true, verificationStatus: true, profile: true } },
      },
    });

    if (!conversation || (conversation.userOneId !== userId && conversation.userTwoId !== userId)) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    // Mark unread messages as read
    await prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        readAt: null,
      },
      data: { readAt: new Date() },
    });

    const [messages, meetups] = await Promise.all([
      prisma.message.findMany({
        where: { conversationId },
        orderBy: { createdAt: "asc" },
      }),
      prisma.meetupProposal.findMany({
        where: { conversationId },
        orderBy: { createdAt: "asc" },
        include: {
          proposer: { select: { id: true, name: true } },
          recipient: { select: { id: true, name: true } },
        },
      }),
    ]);

    const otherUser = conversation.userOneId === userId ? conversation.userTwo : conversation.userOne;

    return NextResponse.json({
      conversationId,
      otherUser,
      messages,
      meetups,
    });
  } catch (error) {
    console.error("GET messages error:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: conversationId } = await params;
    const userId = session.user.id;
    const { content } = await request.json();

    if (!content || !content.trim()) {
      return NextResponse.json({ error: "Message content cannot be empty" }, { status: 400 });
    }

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation || (conversation.userOneId !== userId && conversation.userTwoId !== userId)) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const recipientId = conversation.userOneId === userId ? conversation.userTwoId : conversation.userOneId;

    const message = await prisma.message.create({
      data: {
        conversationId,
        senderId: userId,
        content: content.trim(),
      },
    });

    await prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() },
    });

    await createNotification({
      userId: recipientId,
      type: "NEW_MESSAGE",
      title: `New message from ${session.user.name}`,
      body: content.slice(0, 100),
      link: `/messages?with=${userId}`,
    });

    return NextResponse.json({ message });
  } catch (error) {
    console.error("POST message error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
