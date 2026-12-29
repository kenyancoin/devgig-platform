import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";
import { recordAudit } from "@/lib/audit";

const disputeSchema = z.object({
  contractId: z.string().min(1),
  reason: z.string().min(4).max(120),
  details: z.string().min(10).max(2000),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = disputeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const contract = await prisma.contract.findUnique({ where: { id: parsed.data.contractId } });
  if (
    !contract ||
    (contract.clientId !== session.userId && contract.coderId !== session.userId)
  ) {
    return NextResponse.json({ error: "Contract not found or forbidden" }, { status: 404 });
  }

  const dispute = await prisma.dispute.create({
    data: {
      contractId: contract.id,
      authorId: session.userId,
      reason: parsed.data.reason,
      details: parsed.data.details,
    },
  });

  const otherUserId = contract.clientId === session.userId ? contract.coderId : contract.clientId;
  await createNotification({
    userId: otherUserId,
    type: "CONTRACT",
    title: `Contract Dispute Opened`,
    body: `@${session.username} opened a dispute on "${contract.title}": ${parsed.data.reason}`,
    link: "/contracts",
  });

  await recordAudit({
    userId: session.userId,
    action: "DISPUTE_OPENED",
    target: contract.title,
    metadata: parsed.data.reason,
  });

  return NextResponse.json({ dispute }, { status: 201 });
}