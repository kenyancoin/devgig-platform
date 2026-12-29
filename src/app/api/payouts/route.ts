import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { calculateAvailableBalance, PAYOUT_TYPES } from "@/lib/payouts";
import { recordAudit } from "@/lib/audit";

const addMethodSchema = z.object({
  action: z.literal("ADD_METHOD"),
  type: z.enum(PAYOUT_TYPES),
  label: z.string().min(2).max(60),
  details: z.string().min(4).max(120),
});

const requestPayoutSchema = z.object({
  action: z.literal("REQUEST_PAYOUT"),
  methodId: z.string().min(1),
  amount: z.coerce.number().int().min(10).max(500000),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [methods, requests, paidMilestones] = await Promise.all([
    prisma.payoutMethod.findMany({ where: { userId: session.userId }, orderBy: { createdAt: "desc" } }),
    prisma.payoutRequest.findMany({ where: { userId: session.userId }, orderBy: { createdAt: "desc" } }),
    prisma.milestone.findMany({
      where: { status: "PAID", contract: { coderId: session.userId } },
      select: { amount: true },
    }),
  ]);

  const balance = calculateAvailableBalance({ paidMilestones, payoutRequests: requests });
  return NextResponse.json({ methods, requests, balance });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  if (body?.action === "ADD_METHOD") {
    const parsed = addMethodSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }
    const count = await prisma.payoutMethod.count({ where: { userId: session.userId } });
    const method = await prisma.payoutMethod.create({
      data: {
        userId: session.userId,
        type: parsed.data.type,
        label: parsed.data.label,
        details: parsed.data.details,
        isDefault: count === 0,
      },
    });
    return NextResponse.json({ method }, { status: 201 });
  }

  if (body?.action === "REQUEST_PAYOUT") {
    const parsed = requestPayoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const method = await prisma.payoutMethod.findUnique({ where: { id: parsed.data.methodId } });
    if (!method || method.userId !== session.userId) {
      return NextResponse.json({ error: "Payout method not found" }, { status: 404 });
    }

    const [paidMilestones, requests] = await Promise.all([
      prisma.milestone.findMany({
        where: { status: "PAID", contract: { coderId: session.userId } },
        select: { amount: true },
      }),
      prisma.payoutRequest.findMany({
        where: { userId: session.userId },
        select: { amount: true },
      }),
    ]);

    const { availableBalance } = calculateAvailableBalance({ paidMilestones, payoutRequests: requests });
    if (parsed.data.amount > availableBalance) {
      return NextResponse.json(
        { error: `Insufficient available balance ($${availableBalance})` },
        { status: 400 }
      );
    }

    const requestRecord = await prisma.payoutRequest.create({
      data: {
        userId: session.userId,
        methodId: method.id,
        amount: parsed.data.amount,
        status: "PROCESSING",
      },
    });

    await recordAudit({
      userId: session.userId,
      action: "PAYOUT_REQUESTED",
      target: `$${parsed.data.amount} via ${method.type}`,
      metadata: method.label,
    });

    return NextResponse.json({ request: requestRecord }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing method id" }, { status: 400 });

  await prisma.payoutMethod.deleteMany({ where: { id, userId: session.userId } });
  return NextResponse.json({ ok: true });
}