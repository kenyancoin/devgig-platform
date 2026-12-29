import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim().toLowerCase() || "";
  const availability = searchParams.get("availability") || "ALL";
  const maxRate = Number(searchParams.get("maxRate") || "0");

  const profiles = await prisma.profile.findMany({
    include: {
      user: { select: { username: true } },
      skills: { orderBy: { proficiency: "desc" } },
      projects: { orderBy: [{ featured: "desc" }, { createdAt: "desc" }] },
      reviews: { select: { rating: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const filtered = profiles.filter((p) => {
    if (availability !== "ALL" && p.availability !== availability) return false;
    if (maxRate > 0 && p.hourlyRate > maxRate) return false;
    if (q) {
      const haystack = [
        p.fullName,
        p.headline,
        p.bio,
        p.location,
        p.user.username,
        ...p.skills.map((s) => s.name),
        ...p.projects.map((pr) => `${pr.title} ${pr.techStack}`),
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json({ coders: filtered });
}