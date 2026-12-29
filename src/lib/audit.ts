import { prisma } from "@/lib/prisma";

export async function recordAudit(input: {
  userId?: string | null;
  action: string;
  target: string;
  metadata?: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        target: input.target,
        metadata: input.metadata ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to record audit log:", err);
  }
}