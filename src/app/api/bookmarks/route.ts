import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const bookmarks = await prisma.bookmark.findMany({
    where: { clientId: session.userId },
    include: {
      profile: {
        include: {
          user: { select: { username: true } },
          skills: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ bookmarks });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to bookmark coders" }, { status: 401 });

  const { profileId } = (await req.json()) as { profileId?: string };
  if (!profileId) return NextResponse.json({ error: "profileId required" }, { status: 400 });

  const existing = await prisma.bookmark.findUnique({
    where: { clientId_profileId: { clientId: session.userId, profileId } },
  });

  if (existing) {
    await prisma.bookmark.delete({ where: { id: existing.id } });
    return NextResponse.json({ bookmarked: false });
  }

  await prisma.bookmark.create({
    data: { clientId: session.userId, profileId },
  });

  return NextResponse.json({ bookmarked: true });
}