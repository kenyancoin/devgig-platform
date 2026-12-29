import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { MessagesClient } from "@/components/MessagesClient";

export const dynamic = "force-dynamic";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/auth");

  const { to } = await searchParams;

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

  const serialized = conversations.map((c) => ({
    ...c,
    updatedAt: c.updatedAt.toISOString(),
    messages: c.messages.map((m) => ({
      id: m.id,
      body: m.body,
      createdAt: m.createdAt.toISOString(),
    })),
  }));

  return (
    <MessagesClient
      currentUserId={session.userId}
      initialConversations={serialized}
      prefillRecipient={to}
    />
  );
}