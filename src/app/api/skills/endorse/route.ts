import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";
import { recordAudit } from "@/lib/audit";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to endorse skills" }, { status: 401 });

  const { skillId } = (await req.json()) as { skillId?: string };
  if (!skillId) return NextResponse.json({ error: "skillId required" }, { status: 400 });

  const skill = await prisma.skill.findUnique({
    where: { id: skillId },
    include: { profile: { include: { user: { select: { username: true } } } } },
  });
  if (!skill) return NextResponse.json({ error: "Skill not found" }, { status: 404 });
  if (skill.profile.userId === session.userId) {
    return NextResponse.json({ error: "You cannot endorse your own skill" }, { status: 400 });
  }

  const existing = await prisma.skillEndorsement.findUnique({
    where: { skillId_endorserId: { skillId, endorserId: session.userId } },
  });

  if (existing) {
    await prisma.skillEndorsement.delete({ where: { id: existing.id } });
    const count = await prisma.skillEndorsement.count({ where: { skillId } });
    return NextResponse.json({ endorsed: false, count });
  }

  await prisma.skillEndorsement.create({
    data: { skillId, endorserId: session.userId },
  });
  const count = await prisma.skillEndorsement.count({ where: { skillId } });

  await createNotification({
    userId: skill.profile.userId,
    type: "SYSTEM",
    title: `Skill Endorsed: ${skill.name}`,
    body: `@${session.username} endorsed your ${skill.name} skill.`,
    link: `/coders/${skill.profile.user.username}`,
  });

  await recordAudit({
    userId: session.userId,
    action: "SKILL_ENDORSED",
    target: `${skill.profile.user.username}:${skill.name}`,
  });

  return NextResponse.json({ endorsed: true, count });
}