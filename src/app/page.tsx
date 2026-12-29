import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { CoderDirectory } from "@/components/CoderDirectory";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; availability?: string; maxRate?: string; verified?: string }>;
}) {
  const sp = await searchParams;
  const session = await getSession();

  const coders = await prisma.profile.findMany({
    include: {
      user: { select: { username: true } },
      skills: { orderBy: { proficiency: "desc" } },
      projects: { orderBy: [{ featured: "desc" }, { createdAt: "desc" }] },
      reviews: { select: { rating: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const availableCount = coders.filter((c) => c.availability === "AVAILABLE").length;

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-violet-500/25 bg-gradient-to-br from-[#16112b] via-[#0e0c1a] to-fuchsia-950/30 p-8 shadow-2xl shadow-violet-950/30 md:p-10">
        <div className="max-w-2xl space-y-4">
          <span className="inline-block rounded-full border border-fuchsia-400/35 bg-fuchsia-500/10 px-3.5 py-1 text-xs font-semibold text-fuchsia-300">
            {availableCount} Coders Available for Hire Right Now
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-white md:text-5xl">
            Ship faster with engineers who{" "}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-amber-300 bg-clip-text text-transparent">
              prove it in code.
            </span>
          </h1>
          <p className="text-base text-slate-300">
            Browse developer portfolios, inspect tech skill proficiency, verify live project works, and check instant hire availability.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={session ? "/dashboard" : "/auth"}
              className="rounded-xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-violet-500/20 hover:opacity-95"
            >
              {session ? "Open Dashboard" : "Create Your Profile"}
            </Link>
            <Link
              href="/gigs"
              className="rounded-xl border border-violet-500/30 bg-[#131021] px-5 py-2.5 text-sm font-semibold text-white hover:border-fuchsia-400/50"
            >
              Browse Open Gigs
            </Link>
          </div>
        </div>
      </section>

      <CoderDirectory
        initialCoders={coders}
        isAuthenticated={Boolean(session)}
        initialFilters={{
          query: sp.q || "",
          availability: sp.availability || "ALL",
          maxRate: sp.maxRate && sp.maxRate !== "0" ? sp.maxRate : "",
          verifiedOnly: sp.verified === "true",
        }}
      />
    </div>
  );
}