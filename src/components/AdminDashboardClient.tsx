"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, Users, Briefcase, DollarSign, CheckCircle2, Activity, AlertTriangle } from "lucide-react";

interface AdminProps {
  stats: {
    totalCoders: number;
    availableCoders: number;
    verifiedCoders: number;
    openGigs: number;
    totalContracts: number;
    contractVolume: number;
  };
  coders: {
    id: string;
    fullName: string;
    hourlyRate: number;
    availability: string;
    verified: boolean;
    user: { username: string; email: string };
    _count: { projects: number; skills: number };
  }[];
  gigs: {
    id: string;
    title: string;
    status: string;
    budgetMin: number;
    budgetMax: number;
    client: { username: string };
    _count: { proposals: number };
  }[];
  disputes: {
    id: string;
    reason: string;
    details: string;
    status: string;
    author: { username: string };
    contract: { title: string; totalAmount: number };
  }[];
  auditLogs: {
    id: string;
    action: string;
    target: string;
    metadata: string | null;
    createdAt: string;
    user: { username: string } | null;
  }[];
}

export function AdminDashboardClient({ stats, coders, gigs, disputes, auditLogs }: AdminProps) {
  const router = useRouter();

  async function toggleVerify(profileId: string, verified: boolean) {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "TOGGLE_VERIFY", targetId: profileId, verified: !verified }),
    });
    router.refresh();
  }

  async function setGigStatus(gigId: string, gigStatus: "OPEN" | "CLOSED") {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "SET_GIG_STATUS", targetId: gigId, gigStatus }),
    });
    router.refresh();
  }

  async function resolveDispute(
    disputeId: string,
    disputeStatus: "RESOLVED_CLIENT" | "RESOLVED_CODER" | "DISMISSED"
  ) {
    await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "RESOLVE_DISPUTE",
        targetId: disputeId,
        disputeStatus,
        resolution: `Marked ${disputeStatus} by Admin`,
      }),
    });
    router.refresh();
  }

  const kpis = [
    { label: "Total Coders", value: stats.totalCoders, icon: Users },
    { label: "Available Now", value: stats.availableCoders, icon: CheckCircle2 },
    { label: "Verified Engineers", value: stats.verifiedCoders, icon: ShieldCheck },
    { label: "Open Gigs", value: stats.openGigs, icon: Briefcase },
    { label: "Contracts", value: stats.totalContracts, icon: Briefcase },
    { label: "Contract Volume", value: `$${stats.contractVolume.toLocaleString()}`, icon: DollarSign },
  ];

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-emerald-400" />
          <h1 className="text-2xl font-bold text-white">Platform Admin & Moderation</h1>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Monitor marketplace liquidity, verify engineer portfolios, moderate gigs, and resolve contract disputes.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{k.label}</span>
                <Icon className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-white">{k.value}</p>
            </div>
          );
        })}
      </div>

      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white">Contract Disputes ({disputes.length})</h2>
        </div>
        {disputes.length === 0 ? (
          <p className="text-sm text-slate-400">No disputes filed.</p>
        ) : (
          <div className="space-y-2">
            {disputes.map((d) => (
              <div key={d.id} className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-white">
                    {d.contract.title} · {d.reason}
                  </p>
                  <span className="rounded bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-300">
                    {d.status}
                  </span>
                </div>
                <p className="text-slate-300">{d.details}</p>
                {d.status === "OPEN" && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      onClick={() => resolveDispute(d.id, "RESOLVED_CODER")}
                      className="rounded-lg bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-300"
                    >
                      Favor Coder
                    </button>
                    <button
                      onClick={() => resolveDispute(d.id, "RESOLVED_CLIENT")}
                      className="rounded-lg bg-sky-500/15 px-3 py-1 font-semibold text-sky-300"
                    >
                      Favor Client
                    </button>
                    <button
                      onClick={() => resolveDispute(d.id, "DISMISSED")}
                      className="rounded-lg border border-slate-700 px-3 py-1 font-semibold text-slate-300"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <h2 className="text-lg font-bold text-white">Coder Verification</h2>
        <div className="space-y-2">
          {coders.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm"
            >
              <div>
                <Link href={`/coders/${c.user.username}`} className="font-semibold text-white hover:text-emerald-400">
                  {c.fullName} (@{c.user.username})
                </Link>
                <p className="text-xs text-slate-400">
                  ${c.hourlyRate}/hr · {c._count.skills} skills · {c._count.projects} projects · {c.availability}
                </p>
              </div>
              <button
                onClick={() => toggleVerify(c.id, c.verified)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  c.verified
                    ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-rose-500/15 hover:text-rose-300"
                    : "bg-slate-800 text-white hover:bg-emerald-500 hover:text-slate-950"
                }`}
              >
                {c.verified ? "Verified (Click to Revoke)" : "Verify Engineer"}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <h2 className="text-lg font-bold text-white">Gig Listings Moderation</h2>
        <div className="space-y-2">
          {gigs.map((g) => (
            <div
              key={g.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm"
            >
              <div>
                <Link href={`/gigs/${g.id}`} className="font-semibold text-white hover:text-emerald-400">
                  {g.title}
                </Link>
                <p className="text-xs text-slate-400">
                  by @{g.client.username} · ${g.budgetMin}–${g.budgetMax} · {g._count.proposals} proposals
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-900 px-2 py-1 text-xs font-semibold text-emerald-300">
                  {g.status}
                </span>
                {g.status === "OPEN" ? (
                  <button
                    onClick={() => setGigStatus(g.id, "CLOSED")}
                    className="rounded-lg bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/25"
                  >
                    Close Gig
                  </button>
                ) : (
                  <button
                    onClick={() => setGigStatus(g.id, "OPEN")}
                    className="rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    Reopen
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">Security & Activity Audit Log</h2>
        </div>
        <div className="space-y-2">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs"
            >
              <div>
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-mono font-semibold text-emerald-300">
                  {log.action}
                </span>{" "}
                <span className="font-semibold text-white">{log.target}</span>
                {log.metadata && <span className="text-slate-400"> · {log.metadata}</span>}
              </div>
              <span className="text-slate-500">
                {log.user ? `@${log.user.username} · ` : ""}
                {log.createdAt.slice(0, 16).replace("T", " ")}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}