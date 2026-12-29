import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { calculateAvailableBalance } from "@/lib/payouts";
import { PayoutsClient } from "@/components/PayoutsClient";

export const dynamic = "force-dynamic";

export default async function PayoutsPage() {
  const session = await getSession();
  if (!session) redirect("/auth");

  const [methods, requests, paidMilestones] = await Promise.all([
    prisma.payoutMethod.findMany({ where: { userId: session.userId }, orderBy: { createdAt: "desc" } }),
    prisma.payoutRequest.findMany({ where: { userId: session.userId }, orderBy: { createdAt: "desc" } }),
    prisma.milestone.findMany({
      where: { status: "PAID", contract: { coderId: session.userId } },
      select: { amount: true },
    }),
  ]);

  const balance = calculateAvailableBalance({ paidMilestones, payoutRequests: requests });
  const serializedRequests = requests.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
  }));

  return <PayoutsClient balance={balance} methods={methods} requests={serializedRequests} />;
}