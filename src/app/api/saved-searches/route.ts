import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const saveSearchSchema = z.object({
  label: z.string().min(2).max(80),
  query: z.string().max(100).default(""),
  availability: z.string().default("ALL"),
  maxRate: z.coerce.number().int().min(0).max(2000).default(0),
  verifiedOnly: z.boolean().default(false),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const searches = await prisma.savedSearch.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ searches });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to save searches" }, { status: 401 });

  const body = await req.json();
  const parsed = saveSearchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const search = await prisma.savedSearch.create({
    data: {
      userId: session.userId,
      ...parsed.data,
    },
  });

  return NextResponse.json({ search }, { status: 201 });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing search id" }, { status: 400 });

  await prisma.savedSearch.deleteMany({
    where: { id, userId: session.userId },
  });

  return NextResponse.json({ ok: true });
}