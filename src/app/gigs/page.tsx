import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { GigBoardClient } from "@/components/GigBoardClient";

export const dynamic = "force-dynamic";

export default async function GigsPage() {
  const session = await getSession();

  const gigs = await prisma.gig.findMany({
    where: { status: "OPEN" },
    include: {
      client: { select: { username: true } },
      _count: { select: { proposals: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const serialized = gigs.map((g) => ({
    ...g,
    createdAt: g.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white md:text-3xl">Coding Gig Board</h1>
          <p className="text-sm text-slate-400">
            Browse open engineering contracts and submit proposals directly to clients.
          </p>
        </div>
        {session?.role === "CLIENT" ? (
          <Link
            href="/gigs/new"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            <PlusCircle className="h-4 w-4" /> Post a Gig
          </Link>
        ) : (
          <Link
            href="/auth"
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:border-emerald-500/40"
          >
            Need to hire? Sign in as a Client
          </Link>
        )}
      </div>

      <GigBoardClient initialGigs={serialized} />
    </div>
  );
}