import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { DAYS_OF_WEEK, isValidSlotRange } from "@/lib/availability";

const slotSchema = z.object({
  dayOfWeek: z.enum(DAYS_OF_WEEK),
  startTime: z.string(),
  endTime: z.string(),
  timezone: z.string().min(2).max(30).default("UTC+3"),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await prisma.profile.findUnique({ where: { userId: session.userId } });
  if (!profile) return NextResponse.json({ error: "Coder profile not found" }, { status: 404 });

  const body = await req.json();
  const parsed = slotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  if (!isValidSlotRange(parsed.data.startTime, parsed.data.endTime)) {
    return NextResponse.json({ error: "End time must be after start time (HH:MM)" }, { status: 400 });
  }

  const slot = await prisma.availabilitySlot.create({
    data: { ...parsed.data, profileId: profile.id },
  });

  return NextResponse.json({ slot }, { status: 201 });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing slot id" }, { status: 400 });

  const profile = await prisma.profile.findUnique({ where: { userId: session.userId } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  await prisma.availabilitySlot.deleteMany({ where: { id, profileId: profile.id } });
  return NextResponse.json({ ok: true });
}