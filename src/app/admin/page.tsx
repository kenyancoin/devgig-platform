import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/");

  const [coders, gigs, contracts, auditLogs, disputes] = await Promise.all([
    prisma.profile.findMany({
      include: {
        user: { select: { username: true, email: true } },
        _count: { select: { projects: true, skills: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.gig.findMany({
      include: {
        client: { select: { username: true } },
        _count: { select: { proposals: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.contract.findMany({ select: { totalAmount: true } }),
    prisma.auditLog.findMany({
      include: { user: { select: { username: true } } },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
    prisma.dispute.findMany({
      include: {
        author: { select: { username: true } },
        contract: { select: { title: true, totalAmount: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const stats = {
    totalCoders: coders.length,
    availableCoders: coders.filter((c) => c.availability === "AVAILABLE").length,
    verifiedCoders: coders.filter((c) => c.verified).length,
    openGigs: gigs.filter((g) => g.status === "OPEN").length,
    totalContracts: contracts.length,
    contractVolume: contracts.reduce((sum, c) => sum + c.totalAmount, 0),
  };

  const serializedLogs = auditLogs.map((l) => ({
    ...l,
    createdAt: l.createdAt.toISOString(),
  }));

  return (
    <AdminDashboardClient
      stats={stats}
      coders={coders}
      gigs={gigs}
      disputes={disputes}
      auditLogs={serializedLogs}
    />
  );
}