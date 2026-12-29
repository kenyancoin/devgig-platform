import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(60).optional(),
  headline: z.string().min(4).max(140).optional(),
  bio: z.string().min(10).max(2000).optional(),
  location: z.string().min(2).max(80).optional(),
  hourlyRate: z.coerce.number().min(5).max(1000).optional(),
  yearsExperience: z.coerce.number().min(0).max(50).optional(),
  weeklyHours: z.coerce.number().int().min(0).max(80).optional(),
  engagementTypes: z.string().min(2).max(120).optional(),
  availability: z.enum(["AVAILABLE", "OPEN_TO_OFFERS", "NOT_AVAILABLE"]).optional(),
  githubUrl: z.string().url().or(z.literal("")).optional(),
  websiteUrl: z.string().url().or(z.literal("")).optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await prisma.profile.findUnique({
    where: { userId: session.userId },
    include: {
      skills: { orderBy: { proficiency: "desc" } },
      projects: { orderBy: [{ featured: "desc" }, { createdAt: "desc" }] },
      inquiries: { orderBy: { createdAt: "desc" } },
      reviews: { orderBy: { createdAt: "desc" } },
    },
  });

  return NextResponse.json({ profile });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const existing = await prisma.profile.findUnique({ where: { userId: session.userId } });
  if (!existing) {
    return NextResponse.json({ error: "Coder profile not found for this account" }, { status: 404 });
  }

  const updated = await prisma.profile.update({
    where: { userId: session.userId },
    data: {
      ...parsed.data,
      githubUrl: parsed.data.githubUrl === "" ? null : parsed.data.githubUrl,
      websiteUrl: parsed.data.websiteUrl === "" ? null : parsed.data.websiteUrl,
    },
  });

  return NextResponse.json({ profile: updated });
}