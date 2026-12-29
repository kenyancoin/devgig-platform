import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { WebhooksClient } from "@/components/WebhooksClient";

export const dynamic = "force-dynamic";

export default async function WebhooksPage() {
  const session = await getSession();
  if (!session) redirect("/auth");

  const endpoints = await prisma.webhookEndpoint.findMany({
    where: { userId: session.userId },
    include: {
      deliveries: { orderBy: { createdAt: "desc" }, take: 5 },
    },
    orderBy: { createdAt: "desc" },
  });

  const serialized = endpoints.map((ep) => ({
    ...ep,
    createdAt: ep.createdAt.toISOString(),
    deliveries: ep.deliveries.map((d) => ({
      ...d,
      createdAt: d.createdAt.toISOString(),
    })),
  }));

  return <WebhooksClient initialEndpoints={serialized} />;
}