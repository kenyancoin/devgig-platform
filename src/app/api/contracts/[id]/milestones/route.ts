import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";
import { dispatchUserWebhooks } from "@/lib/webhooks";

const updateMilestoneSchema = z.object({
  milestoneId: z.string().min(1),
  status: z.enum(["PENDING", "IN_PROGRESS", "SUBMITTED", "APPROVED", "PAID"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: contractId } = await context.params;
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: { milestones: true },
  });

  if (!contract) return NextResponse.json({ error: "Contract not found" }, { status: 404 });

  const isClient = contract.clientId === session.userId;
  const isCoder = contract.coderId === session.userId;
  if (!isClient && !isCoder) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = updateMilestoneSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const nextStatus = parsed.data.status;
  if (isCoder && !["IN_PROGRESS", "SUBMITTED"].includes(nextStatus)) {
    return NextResponse.json({ error: "Coders can only mark milestones IN_PROGRESS or SUBMITTED" }, { status: 403 });
  }
  if (isClient && !["APPROVED", "PAID", "IN_PROGRESS"].includes(nextStatus)) {
    return NextResponse.json({ error: "Clients can only mark milestones APPROVED, PAID, or IN_PROGRESS" }, { status: 403 });
  }

  await prisma.milestone.updateMany({
    where: { id: parsed.data.milestoneId, contractId },
    data: { status: nextStatus },
  });

  const updatedMilestones = await prisma.milestone.findMany({ where: { contractId } });
  const allPaid = updatedMilestones.length > 0 && updatedMilestones.every((m) => m.status === "PAID");

  await prisma.contract.update({
    where: { id: contractId },
    data: { status: allPaid ? "COMPLETED" : "ACTIVE" },
  });

  const targetUserId = isCoder ? contract.clientId : contract.coderId;

  await createNotification({
    userId: targetUserId,
    type: "CONTRACT",
    title: `Milestone Updated (${nextStatus})`,
    body: `Contract "${contract.title}" has a milestone marked as ${nextStatus}.`,
    link: "/contracts",
  });

  await dispatchUserWebhooks(targetUserId, "milestone.updated", {
    contractId,
    milestoneId: parsed.data.milestoneId,
    status: nextStatus,
  }).catch(() => {});

  return NextResponse.json({ ok: true, completed: allPaid });
}