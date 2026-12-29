import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

interface GitHubRepo {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  fork: boolean;
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { githubUsername } = (await req.json()) as { githubUsername?: string };
  const cleanUser = (githubUsername || "").trim();

  if (!/^[a-zA-Z0-9-]+$/.test(cleanUser)) {
    return NextResponse.json({ error: "Valid GitHub username required" }, { status: 400 });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.userId },
    include: { projects: true },
  });
  if (!profile) return NextResponse.json({ error: "Coder profile not found" }, { status: 404 });

  const ghRes = await fetch(
    `https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?sort=updated&per_page=8`,
    {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "DevGig-Platform" },
      cache: "no-store",
    }
  );

  if (!ghRes.ok) {
    return NextResponse.json({ error: "Could not fetch repositories from GitHub" }, { status: 400 });
  }

  const repos = (await ghRes.json()) as GitHubRepo[];
  const existingUrls = new Set(profile.projects.map((p) => p.repoUrl).filter(Boolean));

  const candidates = repos.filter((r) => !r.fork && !existingUrls.has(r.html_url)).slice(0, 4);

  let importedCount = 0;
  for (const repo of candidates) {
    const stackList = [repo.language, ...(repo.topics || []).slice(0, 4)].filter(Boolean);
    const techStack = stackList.length > 0 ? stackList.join(",") : "Open Source";

    await prisma.project.create({
      data: {
        profileId: profile.id,
        title: repo.name,
        tagline: `GitHub Repository · ${repo.stargazers_count} stars`,
        description: repo.description || `Open-source project built with ${techStack}.`,
        techStack,
        repoUrl: repo.html_url,
        liveUrl: repo.homepage && repo.homepage.startsWith("http") ? repo.homepage : null,
        featured: repo.stargazers_count > 0,
      },
    });
    importedCount++;
  }

  return NextResponse.json({ importedCount });
}