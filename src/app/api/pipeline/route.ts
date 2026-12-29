import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PIPELINE_STAGES } from "@/lib/payouts";

const upsertSchema = z.object({
  profileId: z.string().min(1),
  stage: z.enum(PIPELINE_STAGES).default("SOURCED"),
  notes: z.string().max(1000).optional(),
});

const patchSchema = z.object({
  id: z.string().min(1),
  stage: z.enum(PIPELINE_STAGES),
  notes: z.string().max(1000).optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const candidates = await prisma.pipelineCandidate.findMany({
    where: { clientId: session.userId },
    include: {
      profile: {
        include: {
          user: { select: { username: true } },
          skills: { take: 4 },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ candidates });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = upsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const candidate = await prisma.pipelineCandidate.upsert({
    where: {
      clientId_profileId: { clientId: session.userId, profileId: parsed.data.profileId },
    },
    update: {
      stage: parsed.data.stage,
      notes: parsed.data.notes ?? undefined,
    },
    create: {
      clientId: session.userId,
      profileId: parsed.data.profileId,
      stage: parsed.data.stage,
      notes: parsed.data.notes ?? null,
    },
  });

  return NextResponse.json({ candidate }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  await prisma.pipelineCandidate.updateMany({
    where: { id: parsed.data.id, clientId: session.userId },
    data: {
      stage: parsed.data.stage,
      ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
    },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing candidate id" }, { status: 400 });

  await prisma.pipelineCandidate.deleteMany({
    where: { id, clientId: session.userId },
  });

  return NextResponse.json({ ok: true });
}