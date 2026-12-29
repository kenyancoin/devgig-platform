import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const patchGigSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "CLOSED"]).optional(),
  proposalId: z.string().optional(),
  proposalStatus: z.enum(["SUBMITTED", "SHORTLISTED", "ACCEPTED", "REJECTED"]).optional(),
});

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await getSession();

  const gig = await prisma.gig.findUnique({
    where: { id },
    include: {
      client: { select: { username: true } },
      proposals: {
        include: {
          coder: {
            select: {
              id: true,
              username: true,
              profile: {
                select: { fullName: true, headline: true, hourlyRate: true, availability: true },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!gig) return NextResponse.json({ error: "Gig not found" }, { status: 404 });

  const isOwner = session?.userId === gig.clientId;
  const visibleProposals = isOwner
    ? gig.proposals
    : gig.proposals.filter((p) => p.coderId === session?.userId);

  return NextResponse.json({
    gig: {
      ...gig,
      proposals: visibleProposals,
      proposalCount: gig.proposals.length,
    },
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const gig = await prisma.gig.findUnique({ where: { id } });
  if (!gig || gig.clientId !== session.userId) {
    return NextResponse.json({ error: "Gig not found or forbidden" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = patchGigSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  if (parsed.data.status) {
    await prisma.gig.update({
      where: { id },
      data: { status: parsed.data.status },
    });
  }

  if (parsed.data.proposalId && parsed.data.proposalStatus) {
    await prisma.gigProposal.updateMany({
      where: { id: parsed.data.proposalId, gigId: id },
      data: { status: parsed.data.proposalStatus },
    });
  }

  return NextResponse.json({ ok: true });
}