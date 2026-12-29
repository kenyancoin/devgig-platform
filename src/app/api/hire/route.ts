import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createNotification } from "@/lib/notifications";

const hireSchema = z.object({
  profileId: z.string().min(1),
  clientName: z.string().min(2).max(60),
  clientEmail: z.string().email(),
  company: z.string().max(80).optional(),
  budget: z.string().min(2).max(50),
  message: z.string().min(10).max(2000),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = hireSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const profile = await prisma.profile.findUnique({ where: { id: parsed.data.profileId } });
  if (!profile) return NextResponse.json({ error: "Coder not found" }, { status: 404 });

  const inquiry = await prisma.hireInquiry.create({ data: parsed.data });

  await createNotification({
    userId: profile.userId,
    type: "INQUIRY",
    title: "New Direct Hire Inquiry",
    body: `${parsed.data.clientName} sent a proposal (${parsed.data.budget}).`,
    link: "/dashboard",
  });

  return NextResponse.json({ inquiry }, { status: 201 });
}