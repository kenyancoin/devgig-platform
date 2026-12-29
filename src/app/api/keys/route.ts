import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateApiKey } from "@/lib/apiKeys";
import { recordAudit } from "@/lib/audit";

const keySchema = z.object({
  name: z.string().min(2).max(60),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const keys = await prisma.apiKey.findMany({
    where: { userId: session.userId },
    select: { id: true, name: true, keyPrefix: true, lastUsedAt: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ keys });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = keySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const { rawKey, keyPrefix, keyHash } = generateApiKey();
  const apiKey = await prisma.apiKey.create({
    data: {
      userId: session.userId,
      name: parsed.data.name,
      keyPrefix,
      keyHash,
    },
    select: { id: true, name: true, keyPrefix: true, createdAt: true },
  });

  await recordAudit({
    userId: session.userId,
    action: "API_KEY_CREATED",
    target: keyPrefix,
    metadata: parsed.data.name,
  });

  return NextResponse.json({ apiKey, rawKey }, { status: 201 });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing key id" }, { status: 400 });

  await prisma.apiKey.deleteMany({
    where: { id, userId: session.userId },
  });

  return NextResponse.json({ ok: true });
}