"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  DollarSign,
  FolderGit2,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  XCircle,
  Star,
  ShieldCheck,
  BookmarkPlus,
} from "lucide-react";
import {
  CoderCardData,
  SortOption,
  filterAndSortCoders,
  getAverageRating,
} from "@/lib/filters";

export type { CoderCardData };

export function AvailabilityBadge({ status }: { status: string }) {
  if (status === "AVAILABLE") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Available for Hire
      </span>
    );
  }
  if (status === "OPEN_TO_OFFERS") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300">
        <Clock className="h-3.5 w-3.5" />
        Open to Offers
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-400">
      <XCircle className="h-3.5 w-3.5" />
      Booked / Not Hiring
    </span>
  );
}

export function CoderDirectory({
  initialCoders,
  isAuthenticated = false,
  initialFilters,
}: {
  initialCoders: CoderCardData[];
  isAuthenticated?: boolean;
  initialFilters?: {
    query?: string;
    availability?: string;
    maxRate?: string;
    verifiedOnly?: boolean;
  };
}) {
  const [query, setQuery] = useState(initialFilters?.query || "");
  const [availabilityFilter, setAvailabilityFilter] = useState(initialFilters?.availability || "ALL");
  const [maxRate, setMaxRate] = useState<string>(initialFilters?.maxRate || "");
  const [verifiedOnly, setVerifiedOnly] = useState(Boolean(initialFilters?.verifiedOnly));
  const [sortBy, setSortBy] = useState<SortOption>("DEFAULT");
  const [saveMsg, setSaveMsg] = useState("");

  const filtered = useMemo(
    () =>
      filterAndSortCoders(initialCoders, {
        query,
        availability: availabilityFilter,
        maxRate: Number(maxRate || 0),
        verifiedOnly,
        sortBy,
      }),
    [initialCoders, query, availabilityFilter, maxRate, verifiedOnly, sortBy]
  );

  async function saveCurrentSearch() {
    const label = [
      query ? `"${query}"` : "All Skills",
      availabilityFilter !== "ALL" ? availabilityFilter : null,
      maxRate ? `<=$${maxRate}/hr` : null,
      verifiedOnly ? "Verified" : null,
    ]
      .filter(Boolean)
      .join(" · ");

    const res = await fetch("/api/saved-searches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label,
        query,
        availability: availabilityFilter,
        maxRate: Number(maxRate || 0),
        verifiedOnly,
      }),
    });
    setSaveMsg(res.ok ? "Saved to your Hub!" : "Sign in to save searches");
    setTimeout(() => setSaveMsg(""), 3000);
  }

  return (
    <div className="space-y-6">
      {/* Search, Filter & Sort Bar */}
      <div className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skill, project, or coder..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="ALL">All Availability</option>
            <option value="AVAILABLE">Available for Hire Only</option>
            <option value="OPEN_TO_OFFERS">Open to Offers</option>
            <option value="NOT_AVAILABLE">Currently Booked</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <input
            type="number"
            min={0}
            value={maxRate}
            onChange={(e) => setMaxRate(e.target.value)}
            placeholder="Max $/hr"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
          >
            <option value="DEFAULT">Sort: Verified First</option>
            <option value="RATE_ASC">Hourly Rate: Low → High</option>
            <option value="RATE_DESC">Hourly Rate: High → Low</option>
            <option value="EXPERIENCE">Most Experienced</option>
            <option value="RATING">Highest Rated</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-400">
        <span>
          Showing {filtered.length} developer{filtered.length === 1 ? "" : "s"}
        </span>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-300">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
            />
            <ShieldCheck className="h-4 w-4 text-emerald-400" /> Verified Only
          </label>

          {isAuthenticated && (
            <button
              type="button"
              onClick={saveCurrentSearch}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:border-emerald-500/40"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              {saveMsg || "Save Search"}
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-400">
          No coders match your filters. Try clearing the search query or filters.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((coder) => {
            const reviews = coder.reviews || [];
            const avg = getAverageRating(reviews);

            return (
              <div
                key={coder.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition hover:border-emerald-500/40"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h2 className="text-xl font-bold text-white">{coder.fullName}</h2>
                        {coder.verified && (
                          <span title="Verified Engineer">
                            <ShieldCheck className="h-5 w-5 text-emerald-400" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">@{coder.user.username}</p>
                    </div>
                    <AvailabilityBadge status={coder.availability} />
                  </div>

                  <p className="mt-3 text-sm font-medium text-emerald-300/90">{coder.headline}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-400">{coder.bio}</p>

                  <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-500" />
                      {coder.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                      <strong className="text-slate-200">${coder.hourlyRate}</strong>/hr
                    </span>
                    {typeof coder.weeklyHours === "number" && coder.weeklyHours > 0 && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-500" />
                        {coder.weeklyHours}h/wk
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <FolderGit2 className="h-3.5 w-3.5 text-slate-500" />
                      {coder.projects.length} project{coder.projects.length === 1 ? "" : "s"}
                    </span>
                    {reviews.length > 0 && (
                      <span className="flex items-center gap-1 text-amber-300">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {avg.toFixed(1)} ({reviews.length})
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {coder.skills.slice(0, 6).map((skill) => (
                      <span
                        key={skill.id}
                        className="rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-300"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>

                  {coder.projects[0] && (
                    <div className="mt-4 rounded-xl border border-slate-800/80 bg-slate-950/70 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Featured Work
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-white">{coder.projects[0].title}</p>
                      <p className="text-xs text-slate-400">{coder.projects[0].tagline}</p>
                    </div>
                  )}
                </div>

                <div className="mt-5 border-t border-slate-800/80 pt-4">
                  <Link
                    href={`/coders/${coder.user.username}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 hover:text-slate-950"
                  >
                    View Portfolio & Hire
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}