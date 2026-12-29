import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";
import { recordAudit } from "@/lib/audit";

const adminPatchSchema = z.object({
  action: z.enum(["TOGGLE_VERIFY", "SET_GIG_STATUS", "RESOLVE_DISPUTE"]),
  targetId: z.string().min(1),
  verified: z.boolean().optional(),
  gigStatus: z.enum(["OPEN", "IN_PROGRESS", "CLOSED"]).optional(),
  disputeStatus: z.enum(["RESOLVED_CLIENT", "RESOLVED_CODER", "DISMISSED"]).optional(),
  resolution: z.string().max(1000).optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const [coders, gigs, contracts, auditLogs, disputes] = await Promise.all([
    prisma.profile.findMany({
      include: {
        user: { select: { id: true, username: true, email: true } },
        _count: { select: { projects: true, skills: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.gig.findMany({
      include: { client: { select: { username: true } }, _count: { select: { proposals: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.contract.findMany({ select: { totalAmount: true, status: true } }),
    prisma.auditLog.findMany({
      include: { user: { select: { username: true } } },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
    prisma.dispute.findMany({
      include: {
        author: { select: { username: true } },
        contract: { select: { title: true, totalAmount: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const stats = {
    totalCoders: coders.length,
    availableCoders: coders.filter((c) => c.availability === "AVAILABLE").length,
    verifiedCoders: coders.filter((c) => c.verified).length,
    openGigs: gigs.filter((g) => g.status === "OPEN").length,
    totalContracts: contracts.length,
    contractVolume: contracts.reduce((sum, c) => sum + c.totalAmount, 0),
  };

  return NextResponse.json({ stats, coders, gigs, auditLogs, disputes });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = adminPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  if (parsed.data.action === "TOGGLE_VERIFY") {
    const profile = await prisma.profile.update({
      where: { id: parsed.data.targetId },
      data: { verified: Boolean(parsed.data.verified) },
      include: { user: true },
    });

    await recordAudit({
      userId: session.userId,
      action: profile.verified ? "PROFILE_VERIFIED" : "PROFILE_UNVERIFIED",
      target: profile.user.username,
    });

    if (profile.verified) {
      await createNotification({
        userId: profile.userId,
        type: "SYSTEM",
        title: "Verified Engineer Badge Awarded",
        body: "An administrator verified your DevGig profile.",
        link: `/coders/${profile.user.username}`,
      });
    }
    return NextResponse.json({ ok: true });
  }

  if (parsed.data.action === "SET_GIG_STATUS" && parsed.data.gigStatus) {
    const gig = await prisma.gig.update({
      where: { id: parsed.data.targetId },
      data: { status: parsed.data.gigStatus },
    });

    await recordAudit({
      userId: session.userId,
      action: "GIG_MODERATED",
      target: gig.title,
      metadata: `Status set to ${parsed.data.gigStatus}`,
    });

    return NextResponse.json({ ok: true });
  }

  if (parsed.data.action === "RESOLVE_DISPUTE" && parsed.data.disputeStatus) {
    const dispute = await prisma.dispute.update({
      where: { id: parsed.data.targetId },
      data: {
        status: parsed.data.disputeStatus,
        resolution: parsed.data.resolution || "Resolved by DevGig Admin",
      },
      include: { contract: true },
    });

    await recordAudit({
      userId: session.userId,
      action: "DISPUTE_RESOLVED",
      target: dispute.contract.title,
      metadata: parsed.data.disputeStatus,
    });

    for (const uid of [dispute.contract.clientId, dispute.contract.coderId]) {
      await createNotification({
        userId: uid,
        type: "CONTRACT",
        title: `Dispute Resolved (${parsed.data.disputeStatus})`,
        body: `Admin resolution on "${dispute.contract.title}": ${dispute.resolution}`,
        link: "/contracts",
      });
    }

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}