import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";

const registerSchema = z.object({
  email: z.string().email(),
  username: z
    .string()
    .min(3)
    .max(24)
    .regex(/^[a-zA-Z0-9-]+$/, "Letters, numbers, and hyphens only"),
  password: z.string().min(6),
  role: z.enum(["CODER", "CLIENT"]).default("CODER"),
  fullName: z.string().max(60).optional(),
  headline: z.string().max(140).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { email, username, password, role, fullName, headline } = parsed.data;
    const normalizedUsername = username.toLowerCase();

    if (role === "CODER" && (!fullName || fullName.trim().length < 2)) {
      return NextResponse.json({ error: "Full name is required for coder profiles" }, { status: 400 });
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username: normalizedUsername }] },
    });
    if (existing) {
      return NextResponse.json({ error: "Email or username already taken" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        username: normalizedUsername,
        passwordHash,
        role,
        ...(role === "CODER"
          ? {
              profile: {
                create: {
                  fullName: fullName!.trim(),
                  headline: headline?.trim() || "Full-Stack Software Engineer",
                  bio: "Passionate developer ready to ship impactful software.",
                  availability: "AVAILABLE",
                },
              },
            }
          : {}),
      },
    });

    const token = createSessionToken({
      userId: user.id,
      username: user.username,
      role: user.role,
    });

    const res = NextResponse.json(
      { ok: true, username: user.username, role: user.role },
      { status: 201 }
    );
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}