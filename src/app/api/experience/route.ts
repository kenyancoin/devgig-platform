import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const experienceSchema = z.object({
  company: z.string().min(2).max(80),
  roleTitle: z.string().min(2).max(100),
  period: z.string().min(2).max(50),
  summary: z.string().min(5).max(1000),
  isCurrent: z.boolean().default(false),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await prisma.profile.findUnique({ where: { userId: session.userId } });
  if (!profile) return NextResponse.json({ error: "Coder profile not found" }, { status: 404 });

  const body = await req.json();
  const parsed = experienceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const experience = await prisma.experience.create({
    data: { ...parsed.data, profileId: profile.id },
  });

  return NextResponse.json({ experience }, { status: 201 });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing experience id" }, { status: 400 });

  const profile = await prisma.profile.findUnique({ where: { userId: session.userId } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  await prisma.experience.deleteMany({ where: { id, profileId: profile.id } });
  return NextResponse.json({ ok: true });
}