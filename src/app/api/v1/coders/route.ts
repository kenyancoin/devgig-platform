import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashApiKey } from "@/lib/apiKeys";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!token) {
    return NextResponse.json(
      { error: "Missing Bearer API key. Generate one at /settings/api" },
      { status: 401 }
    );
  }

  const keyRecord = await prisma.apiKey.findUnique({
    where: { keyHash: hashApiKey(token) },
  });

  if (!keyRecord) {
    return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
  }

  await prisma.apiKey.update({
    where: { id: keyRecord.id },
    data: { lastUsedAt: new Date() },
  });

  const { searchParams } = new URL(req.url);
  const availableOnly = searchParams.get("available") === "true";
  const verifiedOnly = searchParams.get("verified") === "true";
  const skillFilter = searchParams.get("skill")?.trim().toLowerCase() || "";
  const maxRate = Number(searchParams.get("maxRate") || "0");

  const profiles = await prisma.profile.findMany({
    include: {
      user: { select: { username: true } },
      skills: { select: { name: true, category: true, proficiency: true, years: true } },
      _count: { select: { projects: true, reviews: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const filtered = profiles
    .filter((p) => {
      if (availableOnly && p.availability !== "AVAILABLE") return false;
      if (verifiedOnly && !p.verified) return false;
      if (maxRate > 0 && p.hourlyRate > maxRate) return false;
      if (skillFilter && !p.skills.some((s) => s.name.toLowerCase().includes(skillFilter))) {
        return false;
      }
      return true;
    })
    .map((p) => ({
      username: p.user.username,
      fullName: p.fullName,
      headline: p.headline,
      location: p.location,
      hourlyRate: p.hourlyRate,
      weeklyHours: p.weeklyHours,
      availability: p.availability,
      verified: p.verified,
      skills: p.skills,
      projectsCount: p._count.projects,
      reviewsCount: p._count.reviews,
    }));

  return NextResponse.json({ count: filtered.length, coders: filtered });
}