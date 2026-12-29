"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Send, CheckCircle2 } from "lucide-react";

interface ProposalItem {
  id: string;
  proposedRate: number;
  estimatedTime: string;
  coverLetter: string;
  status: string;
  coder: {
    id: string;
    username: string;
    profile: {
      fullName: string;
      headline: string;
      hourlyRate: number;
      availability: string;
    } | null;
  };
}

export function GigDetailClient({
  gigId,
  gigStatus,
  budgetType,
  isOwner,
  isAuthenticated,
  userRole,
  hasApplied,
  proposals,
}: {
  gigId: string;
  gigStatus: string;
  budgetType: string;
  isOwner: boolean;
  isAuthenticated: boolean;
  userRole: string | null;
  hasApplied: boolean;
  proposals: ProposalItem[];
}) {
  const router = useRouter();
  const [proposedRate, setProposedRate] = useState(budgetType === "HOURLY" ? 85 : 3000);
  const [estimatedTime, setEstimatedTime] = useState("2 weeks");
  const [coverLetter, setCoverLetter] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submitProposal(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const res = await fetch(`/api/gigs/${gigId}/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ proposedRate, estimatedTime, coverLetter }),
    });
    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setError(data.error || "Failed to submit proposal");
      return;
    }
    router.refresh();
  }

  async function updateGigStatus(status: string) {
    await fetch(`/api/gigs/${gigId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  async function updateProposalStatus(proposalId: string, proposalStatus: string) {
    await fetch(`/api/gigs/${gigId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ proposalId, proposalStatus }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Owner Controls + Proposal Inbox */}
      {isOwner && (
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-white">Manage Gig & Proposals ({proposals.length})</h2>
            <select
              value={gigStatus}
              onChange={(e) => updateGigStatus(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-emerald-300"
            >
              <option value="OPEN">OPEN</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="CLOSED">CLOSED</option>
            </select>
          </div>

          {proposals.length === 0 ? (
            <p className="text-sm text-slate-400">No coder proposals yet.</p>
          ) : (
            <div className="space-y-3">
              {proposals.map((p) => (
                <div key={p.id} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/coders/${p.coder.username}`}
                        className="font-bold text-white hover:text-emerald-400"
                      >
                        {p.coder.profile?.fullName || p.coder.username}
                      </Link>
                      <p className="text-xs text-slate-400">{p.coder.profile?.headline}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-emerald-400">
                        ${p.proposedRate} {budgetType === "HOURLY" ? "/hr" : "fixed"}
                      </p>
                      <p className="text-xs text-slate-400">Est: {p.estimatedTime}</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300">{p.coverLetter}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                    <span className="text-xs font-semibold text-slate-400">
                      Status: <strong className="text-white">{p.status}</strong>
                    </span>
                    <div className="flex gap-2">
                      {["SHORTLISTED", "ACCEPTED", "REJECTED"].map((st) => (
                        <button
                          key={st}
                          onClick={() => updateProposalStatus(p.id, st)}
                          className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:border-emerald-500/40 hover:text-white"
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Coder Proposal Form */}
      {!isOwner && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          {!isAuthenticated ? (
            <div className="text-center space-y-2">
              <p className="text-sm text-slate-300">Want to apply for this gig?</p>
              <Link
                href="/auth"
                className="inline-block rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950"
              >
                Sign In as a Coder
              </Link>
            </div>
          ) : userRole !== "CODER" ? (
            <p className="text-sm text-slate-400">Only Coder accounts can submit proposals to gigs.</p>
          ) : hasApplied ? (
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
              You have already submitted a proposal for this gig! Status:{" "}
              {proposals[0]?.status || "SUBMITTED"}
            </div>
          ) : gigStatus !== "OPEN" ? (
            <p className="text-sm text-slate-400">This gig is no longer accepting new proposals.</p>
          ) : (
            <form onSubmit={submitProposal} className="space-y-3">
              <h2 className="text-lg font-bold text-white">Submit Your Proposal</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs text-slate-400">
                  Your Bid ({budgetType === "HOURLY" ? "$/hr" : "$ Fixed"})
                  <input
                    type="number"
                    required
                    value={proposedRate}
                    onChange={(e) => setProposedRate(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </label>
                <label className="text-xs text-slate-400">
                  Estimated Delivery Time
                  <input
                    required
                    value={estimatedTime}
                    onChange={(e) => setEstimatedTime(e.target.value)}
                    placeholder="e.g. 2 weeks"
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </label>
              </div>
              <textarea
                required
                rows={4}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Explain your relevant architecture experience, similar projects, and approach..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
              {error && <p className="text-xs text-rose-400">{error}</p>}
              <button
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Submitting..." : "Submit Proposal"}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}