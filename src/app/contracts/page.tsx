import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ContractsClient } from "@/components/ContractsClient";

export const dynamic = "force-dynamic";

export default async function ContractsPage() {
  const session = await getSession();
  if (!session) redirect("/auth");

  const contracts = await prisma.contract.findMany({
    where: {
      OR: [{ clientId: session.userId }, { coderId: session.userId }],
    },
    include: {
      client: { select: { username: true } },
      coder: { select: { username: true, profile: { select: { fullName: true } } } },
      milestones: { orderBy: { order: "asc" } },
      disputes: {
        include: { author: { select: { username: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const serialized = contracts.map((c) => ({
    ...c,
    createdAt: c.createdAt.toISOString(),
    disputes: c.disputes.map((d) => ({
      ...d,
      createdAt: d.createdAt.toISOString(),
    })),
  }));

  return <ContractsClient role={session.role} initialContracts={serialized} />;
}