import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const statusSchema = z.object({
  status: z.enum(["PENDING", "REVIEWED", "ACCEPTED", "DECLINED"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json();
  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const inquiry = await prisma.hireInquiry.findUnique({
    where: { id },
    include: { profile: true },
  });

  if (!inquiry || inquiry.profile.userId !== session.userId) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }

  const updated = await prisma.hireInquiry.update({
    where: { id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json({ inquiry: updated });
}