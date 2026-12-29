import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const projectSchema = z.object({
  title: z.string().min(2).max(80),
  tagline: z.string().min(4).max(140),
  description: z.string().min(10).max(2000),
  caseStudy: z.string().max(4000).optional(),
  imageUrl: z.string().url().or(z.literal("")).optional(),
  techStack: z.string().min(2).max(200),
  liveUrl: z.string().url().or(z.literal("")).optional(),
  repoUrl: z.string().url().or(z.literal("")).optional(),
  featured: z.boolean().optional(),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await prisma.profile.findUnique({ where: { userId: session.userId } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const body = await req.json();
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const project = await prisma.project.create({
    data: {
      title: parsed.data.title,
      tagline: parsed.data.tagline,
      description: parsed.data.description,
      caseStudy: parsed.data.caseStudy?.trim() || null,
      imageUrl: parsed.data.imageUrl || null,
      techStack: parsed.data.techStack,
      liveUrl: parsed.data.liveUrl || null,
      repoUrl: parsed.data.repoUrl || null,
      featured: Boolean(parsed.data.featured),
      profileId: profile.id,
    },
  });
  return NextResponse.json({ project }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { id, featured } = body as { id?: string; featured?: boolean };
  if (!id || typeof featured !== "boolean") {
    return NextResponse.json({ error: "Project id and featured boolean required" }, { status: 400 });
  }

  const profile = await prisma.profile.findUnique({ where: { userId: session.userId } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  await prisma.project.updateMany({
    where: { id, profileId: profile.id },
    data: { featured },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing project id" }, { status: 400 });

  const profile = await prisma.profile.findUnique({ where: { userId: session.userId } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  await prisma.project.deleteMany({ where: { id, profileId: profile.id } });
  return NextResponse.json({ ok: true });
}