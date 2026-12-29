import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PipelineBoardClient } from "@/components/PipelineBoardClient";

export const dynamic = "force-dynamic";

export default async function PipelinePage() {
  const session = await getSession();
  if (!session) redirect("/auth");

  const candidates = await prisma.pipelineCandidate.findMany({
    where: { clientId: session.userId },
    include: {
      profile: {
        include: {
          user: { select: { username: true } },
          skills: { take: 4 },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return <PipelineBoardClient initialCandidates={candidates} />;
}