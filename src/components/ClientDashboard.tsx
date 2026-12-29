"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlusCircle, Briefcase, Bookmark, Trash2, ArrowUpRight, Search } from "lucide-react";
import { AvailabilityBadge } from "@/components/CoderDirectory";

interface ClientDashboardProps {
  username: string;
  gigs: {
    id: string;
    title: string;
    budgetType: string;
    budgetMin: number;
    budgetMax: number;
    status: string;
    _count: { proposals: number };
  }[];
  bookmarks: {
    id: string;
    profile: {
      id: string;
      fullName: string;
      headline: string;
      hourlyRate: number;
      availability: string;
      user: { username: string };
      skills: { id: string; name: string }[];
    };
  }[];
  savedSearches: {
    id: string;
    label: string;
    query: string;
    availability: string;
    maxRate: number;
    verifiedOnly: boolean;
  }[];
}

export function ClientDashboard({ username, gigs, bookmarks, savedSearches }: ClientDashboardProps) {
  const router = useRouter();

  async function removeBookmark(profileId: string) {
    await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId }),
    });
    router.refresh();
  }

  async function deleteSavedSearch(id: string) {
    await fetch(`/api/saved-searches?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Client Hiring Hub</h1>
          <p className="text-sm text-slate-400">
            Signed in as @{username} · Manage posted gigs, shortlisted engineers & saved searches.
          </p>
        </div>
        <Link
          href="/gigs/new"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <PlusCircle className="h-4 w-4" /> Post a New Gig
        </Link>
      </div>

      {/* Saved Talent Searches */}
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">Saved Talent Searches ({savedSearches.length})</h2>
        </div>
        {savedSearches.length === 0 ? (
          <p className="text-sm text-slate-400">
            Use the &ldquo;Save Search&rdquo; button on the Coder Directory to save recurring hiring filters.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {savedSearches.map((s) => {
              const params = new URLSearchParams();
              if (s.query) params.set("q", s.query);
              if (s.availability !== "ALL") params.set("availability", s.availability);
              if (s.maxRate > 0) params.set("maxRate", String(s.maxRate));
              if (s.verifiedOnly) params.set("verified", "true");

              return (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{s.label}</p>
                    <p className="text-xs text-slate-400">
                      Availability: {s.availability} {s.maxRate > 0 ? `· Max $${s.maxRate}/hr` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/?${params.toString()}`}
                      className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-slate-700"
                    >
                      Run
                    </Link>
                    <button
                      onClick={() => deleteSavedSearch(s.id)}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Posted Gigs */}
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">Your Posted Gigs ({gigs.length})</h2>
        </div>

        {gigs.length === 0 ? (
          <p className="text-sm text-slate-400">You haven&apos;t posted any gigs yet.</p>
        ) : (
          <div className="grid gap-3">
            {gigs.map((g) => (
              <div
                key={g.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4"
              >
                <div>
                  <Link href={`/gigs/${g.id}`} className="font-semibold text-white hover:text-emerald-400">
                    {g.title}
                  </Link>
                  <p className="text-xs text-slate-400">
                    ${g.budgetMin}–${g.budgetMax} ({g.budgetType}) · {g._count.proposals} proposal
                    {g._count.proposals === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                    {g.status}
                  </span>
                  <Link
                    href={`/gigs/${g.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                  >
                    Review Proposals <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bookmarked Coders */}
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="flex items-center gap-2">
          <Bookmark className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">Shortlisted Coders ({bookmarks.length})</h2>
        </div>

        {bookmarks.length === 0 ? (
          <p className="text-sm text-slate-400">No shortlisted coders yet. Browse the directory to bookmark engineers.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {bookmarks.map(({ id, profile }) => (
              <div key={id} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/coders/${profile.user.username}`}
                      className="font-bold text-white hover:text-emerald-400"
                    >
                      {profile.fullName}
                    </Link>
                    <p className="text-xs text-slate-400">${profile.hourlyRate}/hr</p>
                  </div>
                  <AvailabilityBadge status={profile.availability} />
                </div>
                <p className="text-xs text-slate-300">{profile.headline}</p>
                <div className="flex items-center justify-between pt-2">
                  <div className="flex flex-wrap gap-1">
                    {profile.skills.slice(0, 3).map((s) => (
                      <span key={s.id} className="rounded bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
                        {s.name}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => removeBookmark(profile.id)}
                    className="text-slate-500 hover:text-rose-400"
                    title="Remove from shortlist"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}