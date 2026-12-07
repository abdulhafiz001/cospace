import { prisma } from "./prisma";

export type NotificationType =
  | "HIGH_MATCH"
  | "NEW_MESSAGE"
  | "MEETUP_PROPOSAL"
  | "MEETUP_UPDATE"
  | "VERIFICATION_UPDATE"
  | "AGREEMENT_UPDATE";

export async function createNotification({
  userId,
  type,
  title,
  body,
  link
}: {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
}) {
  try {
    return await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        body,
        link
      }
    });
  } catch (error) {
    console.error("Failed to create in-app notification:", error);
    return null;
  }
}
