import { notFound } from "next/navigation";
import { DollarSign, Clock, Globe, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { GigDetailClient } from "@/components/GigDetailClient";

export const dynamic = "force-dynamic";

export default async function GigDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();

  const gig = await prisma.gig.findUnique({
    where: { id },
    include: {
      client: { select: { username: true } },
      proposals: {
        include: {
          coder: {
            select: {
              id: true,
              username: true,
              profile: {
                select: { fullName: true, headline: true, hourlyRate: true, availability: true },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!gig) notFound();

  const isOwner = session?.userId === gig.clientId;
  const visibleProposals = isOwner
    ? gig.proposals
    : gig.proposals.filter((p) => p.coderId === session?.userId);

  const hasApplied = Boolean(
    session && gig.proposals.some((p) => p.coderId === session.userId)
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-white md:text-3xl">{gig.title}</h1>
            <p className="mt-1 text-sm text-slate-400">
              {gig.company ? `${gig.company} · ` : ""}Posted by @{gig.client.username}
            </p>
          </div>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
            {gig.status}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-5 border-y border-slate-800 py-4 text-sm text-slate-300">
          <span className="flex items-center gap-1.5">
            <DollarSign className="h-4 w-4 text-emerald-400" />
            <strong>
              ${gig.budgetMin.toLocaleString()}–${gig.budgetMax.toLocaleString()}
            </strong>{" "}
            ({gig.budgetType === "FIXED" ? "Fixed" : "/hr"})
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-slate-500" /> {gig.timeline}
          </span>
          {gig.remote && (
            <span className="flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-slate-500" /> Remote
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Users className="h-4 w-4 text-slate-500" /> {gig.proposals.length} proposal
            {gig.proposals.length === 1 ? "" : "s"}
          </span>
        </div>

        <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-300">
          {gig.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {gig.techRequired.split(",").map((t) => (
            <span
              key={t}
              className="rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-300"
            >
              {t.trim()}
            </span>
          ))}
        </div>
      </div>

      <GigDetailClient
        gigId={gig.id}
        gigStatus={gig.status}
        budgetType={gig.budgetType}
        isOwner={isOwner}
        isAuthenticated={Boolean(session)}
        userRole={session?.role ?? null}
        hasApplied={hasApplied}
        proposals={visibleProposals}
      />
    </div>
  );
}