import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const convo = await prisma.conversation.findUnique({
    where: { id },
    include: {
      participantA: { select: { id: true, username: true, role: true, profile: { select: { fullName: true } } } },
      participantB: { select: { id: true, username: true, role: true, profile: { select: { fullName: true } } } },
      messages: {
        include: { sender: { select: { id: true, username: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (
    !convo ||
    (convo.participantAId !== session.userId && convo.participantBId !== session.userId)
  ) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  // Mark incoming unread messages as read
  await prisma.message.updateMany({
    where: {
      conversationId: id,
      senderId: { not: session.userId },
      read: false,
    },
    data: { read: true },
  });

  return NextResponse.json({ conversation: convo });
}