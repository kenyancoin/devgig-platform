import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ApiKeysClient } from "@/components/ApiKeysClient";

export const dynamic = "force-dynamic";

export default async function ApiSettingsPage() {
  const session = await getSession();
  if (!session) redirect("/auth");

  const keys = await prisma.apiKey.findMany({
    where: { userId: session.userId },
    select: { id: true, name: true, keyPrefix: true, lastUsedAt: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  const serialized = keys.map((k) => ({
    ...k,
    lastUsedAt: k.lastUsedAt ? k.lastUsedAt.toISOString() : null,
    createdAt: k.createdAt.toISOString(),
  }));

  return <ApiKeysClient initialKeys={serialized} />;
}