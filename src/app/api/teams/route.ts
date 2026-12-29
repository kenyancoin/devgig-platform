import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canManageOrgMembers, ORG_ROLES, slugifyOrgName } from "@/lib/teams";
import { createNotification } from "@/lib/notifications";
import { recordAudit } from "@/lib/audit";

const createOrgSchema = z.object({
  name: z.string().min(2).max(80),
  website: z.string().url().or(z.literal("")).optional(),
  description: z.string().max(500).optional(),
});

const inviteSchema = z.object({
  organizationId: z.string().min(1),
  username: z.string().min(2),
  role: z.enum(ORG_ROLES).default("RECRUITER"),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const memberships = await prisma.orgMember.findMany({
    where: { userId: session.userId },
    include: {
      organization: {
        include: {
          members: {
            include: { user: { select: { id: true, username: true, role: true } } },
            orderBy: { joinedAt: "asc" },
          },
        },
      },
    },
    orderBy: { joinedAt: "desc" },
  });

  return NextResponse.json({
    teams: memberships.map((m) => ({
      myRole: m.role,
      ...m.organization,
    })),
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = createOrgSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  let slug = slugifyOrgName(parsed.data.name) || `team-${Date.now()}`;
  const conflict = await prisma.organization.findUnique({ where: { slug } });
  if (conflict) {
    slug = `${slug}-${Math.floor(100 + Math.random() * 900)}`;
  }

  const org = await prisma.organization.create({
    data: {
      name: parsed.data.name.trim(),
      slug,
      website: parsed.data.website || null,
      description: parsed.data.description?.trim() || null,
      members: {
        create: {
          userId: session.userId,
          role: "OWNER",
        },
      },
    },
  });

  await recordAudit({
    userId: session.userId,
    action: "TEAM_CREATED",
    target: org.name,
  });

  return NextResponse.json({ organization: org }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = inviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const myMembership = await prisma.orgMember.findUnique({
    where: {
      organizationId_userId: {
        organizationId: parsed.data.organizationId,
        userId: session.userId,
      },
    },
    include: { organization: true },
  });

  if (!myMembership || !canManageOrgMembers(myMembership.role)) {
    return NextResponse.json({ error: "Only team owners can invite members" }, { status: 403 });
  }

  const targetUser = await prisma.user.findUnique({
    where: { username: parsed.data.username.toLowerCase() },
  });
  if (!targetUser) return NextResponse.json({ error: "Username not found" }, { status: 404 });

  await prisma.orgMember.upsert({
    where: {
      organizationId_userId: {
        organizationId: parsed.data.organizationId,
        userId: targetUser.id,
      },
    },
    update: { role: parsed.data.role },
    create: {
      organizationId: parsed.data.organizationId,
      userId: targetUser.id,
      role: parsed.data.role,
    },
  });

  await createNotification({
    userId: targetUser.id,
    type: "SYSTEM",
    title: `Added to Team: ${myMembership.organization.name}`,
    body: `@${session.username} added you as ${parsed.data.role}.`,
    link: "/teams",
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const organizationId = searchParams.get("organizationId");
  const memberUserId = searchParams.get("userId") || session.userId;
  if (!organizationId) {
    return NextResponse.json({ error: "organizationId required" }, { status: 400 });
  }

  if (memberUserId !== session.userId) {
    const myMembership = await prisma.orgMember.findUnique({
      where: { organizationId_userId: { organizationId, userId: session.userId } },
    });
    if (!myMembership || !canManageOrgMembers(myMembership.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  await prisma.orgMember.deleteMany({
    where: { organizationId, userId: memberUserId },
  });

  return NextResponse.json({ ok: true });
}