import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateWebhookSecret } from "@/lib/webhooks";

const createWebhookSchema = z.object({
  url: z.string().url(),
  events: z.string().min(3).max(300),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const endpoints = await prisma.webhookEndpoint.findMany({
    where: { userId: session.userId },
    include: {
      deliveries: { orderBy: { createdAt: "desc" }, take: 5 },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ endpoints });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createWebhookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const endpoint = await prisma.webhookEndpoint.create({
    data: {
      userId: session.userId,
      url: parsed.data.url,
      events: parsed.data.events,
      secret: generateWebhookSecret(),
      active: true,
    },
  });

  return NextResponse.json({ endpoint }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, active } = (await req.json()) as { id?: string; active?: boolean };
  if (!id || typeof active !== "boolean") {
    return NextResponse.json({ error: "id and active boolean required" }, { status: 400 });
  }

  await prisma.webhookEndpoint.updateMany({
    where: { id, userId: session.userId },
    data: { active },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing endpoint id" }, { status: 400 });

  await prisma.webhookEndpoint.deleteMany({
    where: { id, userId: session.userId },
  });

  return NextResponse.json({ ok: true });
}