import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import AppShell from "@/components/layout/AppShell";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  // Look up user to check onboarding status & unread counts
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      image: true,
      verificationStatus: true,
      onboardingCompleted: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  if (user.role === "ADMIN") {
    redirect("/admin");
  }

  if (!user.onboardingCompleted) {
    redirect("/onboarding");
  }

  // Count unread notifications
  const unreadNotificationsCount = await prisma.notification.count({
    where: {
      userId: user.id,
      isRead: false,
    },
  });

  // Count unread messages (messages sent to user that are unread)
  const unreadMessagesCount = await prisma.message.count({
    where: {
      readAt: null,
      senderId: { not: user.id },
      conversation: {
        OR: [{ userOneId: user.id }, { userTwoId: user.id }],
      },
    },
  });

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-xs text-[#64748B]">Loading CoSpace...</div>}>
      <AppShell
        user={user}
        unreadMessagesCount={unreadMessagesCount}
        unreadNotificationsCount={unreadNotificationsCount}
      >
        {children}
      </AppShell>
    </Suspense>
  );
}
