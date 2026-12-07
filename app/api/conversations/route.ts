import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [{ userOneId: userId }, { userTwoId: userId }],
      },
      include: {
        userOne: {
          select: {
            id: true,
            name: true,
            image: true,
            verificationStatus: true,
            profile: { select: { primaryDistrict: true, occupationTitle: true } },
          },
        },
        userTwo: {
          select: {
            id: true,
            name: true,
            image: true,
            verificationStatus: true,
            profile: { select: { primaryDistrict: true, occupationTitle: true } },
          },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { lastMessageAt: "desc" },
    });

    const formatted = await Promise.all(
      conversations.map(async (c) => {
        const otherUser = c.userOneId === userId ? c.userTwo : c.userOne;
        const unreadCount = await prisma.message.count({
          where: {
            conversationId: c.id,
            senderId: otherUser.id,
            readAt: null,
          },
        });

        return {
          id: c.id,
          otherUser: {
            id: otherUser.id,
            name: otherUser.name,
            image: otherUser.image,
            verificationStatus: otherUser.verificationStatus,
            district: otherUser.profile?.primaryDistrict || "Abuja",
            occupation: otherUser.profile?.occupationTitle || "Professional",
          },
          lastMessage: c.messages[0] ? c.messages[0].content : "No messages yet",
          lastMessageAt: c.messages[0] ? c.messages[0].createdAt : c.lastMessageAt,
          unreadCount,
        };
      })
    );

    return NextResponse.json({
      conversations: formatted,
      currentUserVerificationStatus:
        (session.user as { verificationStatus?: string }).verificationStatus || "UNVERIFIED",
    });
  } catch (error) {
    console.error("GET /api/conversations error:", error);
    return NextResponse.json({ error: "Failed to fetch conversations" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { targetUserId } = await request.json();

    if (!targetUserId || targetUserId === userId) {
      return NextResponse.json({ error: "Invalid target user" }, { status: 400 });
    }

    const userOneId = userId < targetUserId ? userId : targetUserId;
    const userTwoId = userId < targetUserId ? targetUserId : userId;

    let conversation = await prisma.conversation.findUnique({
      where: {
        userOneId_userTwoId: {
          userOneId,
          userTwoId,
        },
      },
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          userOneId,
          userTwoId,
        },
      });
    }

    return NextResponse.json({ conversationId: conversation.id });
  } catch (error) {
    console.error("POST /api/conversations error:", error);
    return NextResponse.json({ error: "Failed to create conversation" }, { status: 500 });
  }
}
