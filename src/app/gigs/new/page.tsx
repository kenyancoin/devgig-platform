"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GIG_TIMELINES } from "@/lib/constants";

export default function NewGigPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [techRequired, setTechRequired] = useState("");
  const [budgetType, setBudgetType] = useState<"FIXED" | "HOURLY">("FIXED");
  const [budgetMin, setBudgetMin] = useState(1500);
  const [budgetMax, setBudgetMax] = useState(4000);
  const [timeline, setTimeline] = useState<string>(GIG_TIMELINES[2]);
  const [remote, setRemote] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/gigs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        company,
        description,
        techRequired,
        budgetType,
        budgetMin,
        budgetMax,
        timeline,
        remote,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Failed to post gig");
      return;
    }

    router.push(`/gigs/${data.gig.id}`);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/60 p-6 md:p-8">
      <h1 className="text-2xl font-bold text-white">Post a Coding Gig</h1>
      <p className="mt-1 text-sm text-slate-400">
        Describe your technical scope and budget to receive proposals from vetted coders.
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Gig Title (e.g. Build Stripe Billing Portal in Next.js)"
          className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
        />
        <input
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Company / Project Name (optional)"
          className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
        />
        <textarea
          required
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Detailed project requirements, deliverables, and existing stack..."
          className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
        />
        <input
          required
          value={techRequired}
          onChange={(e) => setTechRequired(e.target.value)}
          placeholder="Required Skills (comma separated: Next.js,TypeScript,PostgreSQL)"
          className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-xs text-slate-400">
            Budget Type
            <select
              value={budgetType}
              onChange={(e) => setBudgetType(e.target.value as "FIXED" | "HOURLY")}
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="FIXED">Fixed Price</option>
              <option value="HOURLY">Hourly Rate</option>
            </select>
          </label>
          <label className="text-xs text-slate-400">
            Min ($)
            <input
              type="number"
              required
              value={budgetMin}
              onChange={(e) => setBudgetMin(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="text-xs text-slate-400">
            Max ($)
            <input
              type="number"
              required
              value={budgetMax}
              onChange={(e) => setBudgetMax(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="flex-1 text-xs text-slate-400">
            Expected Timeline
            <select
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              {GIG_TIMELINES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-4 flex items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" checked={remote} onChange={(e) => setRemote(e.target.checked)} />
            100% Remote
          </label>
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <button
          disabled={loading}
          className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          {loading ? "Publishing..." : "Publish Gig"}
        </button>
      </form>
    </div>
  );
}