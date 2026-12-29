"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, DollarSign, Clock, Globe, Users, ArrowUpRight } from "lucide-react";

export interface GigCardItem {
  id: string;
  title: string;
  company: string | null;
  description: string;
  techRequired: string;
  budgetType: string;
  budgetMin: number;
  budgetMax: number;
  timeline: string;
  remote: boolean;
  status: string;
  createdAt: string;
  client: { username: string };
  _count: { proposals: number };
}

export function GigBoardClient({ initialGigs }: { initialGigs: GigCardItem[] }) {
  const [query, setQuery] = useState("");
  const [budgetFilter, setBudgetFilter] = useState("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialGigs.filter((g) => {
      if (budgetFilter !== "ALL" && g.budgetType !== budgetFilter) return false;
      if (q) {
        const hay = `${g.title} ${g.company || ""} ${g.description} ${g.techRequired}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialGigs, query, budgetFilter]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-12">
        <div className="relative md:col-span-8">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search gigs by stack (Kubernetes, Stripe, React) or keyword..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={budgetFilter}
            onChange={(e) => setBudgetFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="ALL">All Budget Types</option>
            <option value="FIXED">Fixed Price</option>
            <option value="HOURLY">Hourly Rate</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-400">
          No open gigs match your filters.
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((gig) => (
            <div
              key={gig.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition hover:border-emerald-500/40"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white">{gig.title}</h2>
                  <p className="text-xs text-slate-400">
                    {gig.company ? `${gig.company} · ` : ""}Posted by @{gig.client.username}
                  </p>
                </div>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                  {gig.status}
                </span>
              </div>

              <p className="mt-3 line-clamp-2 text-sm text-slate-300">{gig.description}</p>

              <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                  <strong className="text-slate-200">
                    ${gig.budgetMin.toLocaleString()}–${gig.budgetMax.toLocaleString()}
                  </strong>{" "}
                  ({gig.budgetType === "FIXED" ? "Fixed" : "/hr"})
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-slate-500" /> {gig.timeline}
                </span>
                {gig.remote && (
                  <span className="flex items-center gap-1">
                    <Globe className="h-3.5 w-3.5 text-slate-500" /> Remote
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-slate-500" /> {gig._count.proposals} proposal
                  {gig._count.proposals === 1 ? "" : "s"}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {gig.techRequired.split(",").map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-300"
                    >
                      {t.trim()}
                    </span>
                  ))}
                </div>

                <Link
                  href={`/gigs/${gig.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 hover:text-slate-950"
                >
                  View & Apply <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}