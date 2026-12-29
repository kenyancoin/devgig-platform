import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const createGigSchema = z.object({
  title: z.string().min(5).max(120),
  company: z.string().max(80).optional(),
  description: z.string().min(20).max(4000),
  techRequired: z.string().min(2).max(200),
  budgetType: z.enum(["FIXED", "HOURLY"]).default("FIXED"),
  budgetMin: z.coerce.number().min(10).max(500000),
  budgetMax: z.coerce.number().min(10).max(500000),
  timeline: z.string().min(2).max(60).default("2-4 weeks"),
  remote: z.boolean().default(true),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim().toLowerCase() || "";
  const status = searchParams.get("status") || "OPEN";
  const budgetType = searchParams.get("budgetType") || "ALL";

  const gigs = await prisma.gig.findMany({
    include: {
      client: { select: { username: true } },
      _count: { select: { proposals: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const filtered = gigs.filter((g) => {
    if (status !== "ALL" && g.status !== status) return false;
    if (budgetType !== "ALL" && g.budgetType !== budgetType) return false;
    if (q) {
      const hay = `${g.title} ${g.company || ""} ${g.description} ${g.techRequired}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json({ gigs: filtered });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (session.role !== "CLIENT") {
    return NextResponse.json({ error: "Only Client accounts can post gigs" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createGigSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  if (parsed.data.budgetMax < parsed.data.budgetMin) {
    return NextResponse.json({ error: "Max budget must be >= Min budget" }, { status: 400 });
  }

  const gig = await prisma.gig.create({
    data: {
      ...parsed.data,
      company: parsed.data.company?.trim() || null,
      clientId: session.userId,
    },
  });

  return NextResponse.json({ gig }, { status: 201 });
}