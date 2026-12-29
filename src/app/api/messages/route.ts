import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";

const sendSchema = z.object({
  conversationId: z.string().optional(),
  recipientUsername: z.string().optional(),
  subject: z.string().max(120).optional(),
  body: z.string().min(1).max(4000),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [{ participantAId: session.userId }, { participantBId: session.userId }],
    },
    include: {
      participantA: { select: { id: true, username: true, role: true, profile: { select: { fullName: true } } } },
      participantB: { select: { id: true, username: true, role: true, profile: { select: { fullName: true } } } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ conversations });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to send messages" }, { status: 401 });

  const json = await req.json();
  const parsed = sendSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  let convoId = parsed.data.conversationId;
  let recipientId = "";

  if (convoId) {
    const existing = await prisma.conversation.findUnique({ where: { id: convoId } });
    if (
      !existing ||
      (existing.participantAId !== session.userId && existing.participantBId !== session.userId)
    ) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }
    recipientId =
      existing.participantAId === session.userId
        ? existing.participantBId
        : existing.participantAId;
  } else {
    if (!parsed.data.recipientUsername) {
      return NextResponse.json({ error: "recipientUsername or conversationId required" }, { status: 400 });
    }
    const recipient = await prisma.user.findUnique({
      where: { username: parsed.data.recipientUsername.toLowerCase() },
    });
    if (!recipient) return NextResponse.json({ error: "Recipient user not found" }, { status: 404 });
    if (recipient.id === session.userId) {
      return NextResponse.json({ error: "Cannot message yourself" }, { status: 400 });
    }
    recipientId = recipient.id;

    const [participantAId, participantBId] = [session.userId, recipient.id].sort();
    const convo = await prisma.conversation.upsert({
      where: { participantAId_participantBId: { participantAId, participantBId } },
      update: {},
      create: {
        participantAId,
        participantBId,
        subject: parsed.data.subject?.trim() || "Project Discussion",
      },
    });
    convoId = convo.id;
  }

  const message = await prisma.message.create({
    data: {
      conversationId: convoId,
      senderId: session.userId,
      body: parsed.data.body.trim(),
    },
    include: {
      sender: { select: { id: true, username: true } },
    },
  });

  await prisma.conversation.update({
    where: { id: convoId },
    data: { updatedAt: new Date() },
  });

  if (recipientId) {
    await createNotification({
      userId: recipientId,
      type: "MESSAGE",
      title: `New message from @${session.username}`,
      body: parsed.data.body.trim().slice(0, 100),
      link: "/messages",
    });
  }

  return NextResponse.json({ conversationId: convoId, message }, { status: 201 });
}