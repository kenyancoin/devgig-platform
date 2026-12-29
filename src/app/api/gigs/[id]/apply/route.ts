import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";
import { dispatchUserWebhooks } from "@/lib/webhooks";

const applySchema = z.object({
  proposedRate: z.coerce.number().min(10).max(500000),
  estimatedTime: z.string().min(2).max(60),
  coverLetter: z.string().min(20).max(3000),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (session.role !== "CODER") {
    return NextResponse.json({ error: "Only Coder accounts can apply to gigs" }, { status: 403 });
  }

  const { id: gigId } = await context.params;
  const gig = await prisma.gig.findUnique({ where: { id: gigId } });
  if (!gig || gig.status !== "OPEN") {
    return NextResponse.json({ error: "Gig is not open for proposals" }, { status: 400 });
  }

  const existing = await prisma.gigProposal.findUnique({
    where: { gigId_coderId: { gigId, coderId: session.userId } },
  });
  if (existing) {
    return NextResponse.json({ error: "You have already submitted a proposal for this gig" }, { status: 409 });
  }

  const body = await req.json();
  const parsed = applySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const proposal = await prisma.gigProposal.create({
    data: {
      gigId,
      coderId: session.userId,
      ...parsed.data,
    },
  });

  await createNotification({
    userId: gig.clientId,
    type: "PROPOSAL",
    title: "New Gig Proposal Received",
    body: `@${session.username} applied to "${gig.title}" ($${parsed.data.proposedRate}).`,
    link: `/gigs/${gig.id}`,
  });

  await dispatchUserWebhooks(gig.clientId, "gig.proposal.created", {
    gigId: gig.id,
    gigTitle: gig.title,
    coderUsername: session.username,
    proposedRate: parsed.data.proposedRate,
  }).catch(() => {});

  return NextResponse.json({ proposal }, { status: 201 });
}