import { prisma } from "@/lib/prisma";

export async function createNotification(input: {
  userId: string;
  type: "INQUIRY" | "PROPOSAL" | "MESSAGE" | "CONTRACT" | "SYSTEM";
  title: string;
  body: string;
  link?: string;
}) {
  try {
    await prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.type,
        title: input.title,
        body: input.body,
        link: input.link ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to create notification:", err);
  }
}