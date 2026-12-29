import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const reviewSchema = z.object({
  profileId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(5).max(1000),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to leave a review" }, { status: 401 });

  const body = await req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const profile = await prisma.profile.findUnique({ where: { id: parsed.data.profileId } });
  if (!profile) return NextResponse.json({ error: "Coder profile not found" }, { status: 404 });
  if (profile.userId === session.userId) {
    return NextResponse.json({ error: "You cannot review your own profile" }, { status: 400 });
  }

  const review = await prisma.review.create({
    data: {
      profileId: parsed.data.profileId,
      authorId: session.userId,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
    },
    include: {
      author: { select: { username: true } },
    },
  });

  return NextResponse.json({ review }, { status: 201 });
}