import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const createContractSchema = z.object({
  coderUsername: z.string().min(2),
  title: z.string().min(4).max(120),
  summary: z.string().min(10).max(2000),
  milestones: z
    .array(
      z.object({
        title: z.string().min(2).max(100),
        description: z.string().min(4).max(1000),
        amount: z.coerce.number().int().min(10).max(500000),
        dueDate: z.string().optional(),
      })
    )
    .min(1),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const contracts = await prisma.contract.findMany({
    where: {
      OR: [{ clientId: session.userId }, { coderId: session.userId }],
    },
    include: {
      client: { select: { username: true, email: true } },
      coder: { select: { username: true, email: true, profile: { select: { fullName: true } } } },
      milestones: { orderBy: { order: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ contracts });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "CLIENT") {
    return NextResponse.json({ error: "Only Client accounts can create contracts" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createContractSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  const coder = await prisma.user.findUnique({
    where: { username: parsed.data.coderUsername.toLowerCase() },
  });
  if (!coder || coder.role !== "CODER") {
    return NextResponse.json({ error: "Coder username not found" }, { status: 404 });
  }

  const totalAmount = parsed.data.milestones.reduce((sum, m) => sum + m.amount, 0);

  const contract = await prisma.contract.create({
    data: {
      clientId: session.userId,
      coderId: coder.id,
      title: parsed.data.title,
      summary: parsed.data.summary,
      totalAmount,
      status: "ACTIVE",
      milestones: {
        create: parsed.data.milestones.map((m, idx) => ({
          order: idx + 1,
          title: m.title,
          description: m.description,
          amount: m.amount,
          dueDate: m.dueDate || null,
          status: idx === 0 ? "IN_PROGRESS" : "PENDING",
        })),
      },
    },
    include: { milestones: { orderBy: { order: "asc" } } },
  });

  return NextResponse.json({ contract }, { status: 201 });
}