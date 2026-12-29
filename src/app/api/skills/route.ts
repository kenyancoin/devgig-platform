import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const skillSchema = z.object({
  name: z.string().min(1).max(40),
  category: z
    .enum(["Language", "Framework", "Cloud", "Database", "DevOps", "Mobile", "AI / ML", "Other"])
    .default("Language"),
  proficiency: z.coerce.number().min(1).max(100),
  years: z.coerce.number().min(1).max(30),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await prisma.profile.findUnique({ where: { userId: session.userId } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const body = await req.json();
  const parsed = skillSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const skill = await prisma.skill.create({
    data: { ...parsed.data, profileId: profile.id },
  });
  return NextResponse.json({ skill }, { status: 201 });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing skill id" }, { status: 400 });

  const profile = await prisma.profile.findUnique({ where: { userId: session.userId } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  await prisma.skill.deleteMany({ where: { id, profileId: profile.id } });
  return NextResponse.json({ ok: true });
}