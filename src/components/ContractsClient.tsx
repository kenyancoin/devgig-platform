"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, FileText, Trash2, Printer, AlertTriangle } from "lucide-react";

interface MilestoneItem {
  id: string;
  order: number;
  title: string;
  description: string;
  amount: number;
  dueDate: string | null;
  status: string;
}

interface DisputeItem {
  id: string;
  reason: string;
  details: string;
  status: string;
  resolution: string | null;
  createdAt: string;
  author: { username: string };
}

interface ContractItem {
  id: string;
  title: string;
  summary: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  client: { username: string };
  coder: { username: string; profile: { fullName: string } | null };
  milestones: MilestoneItem[];
  disputes: DisputeItem[];
}

export function ContractsClient({
  role,
  initialContracts,
}: {
  role: string;
  initialContracts: ContractItem[];
}) {
  const router = useRouter();
  const [showNew, setShowNew] = useState(false);
  const [coderUsername, setCoderUsername] = useState("amina-k");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [milestones, setMilestones] = useState([
    { title: "Phase 1: Core Architecture", description: "Database schema and API routes", amount: 1500, dueDate: "" },
  ]);
  const [error, setError] = useState("");

  // Dispute form state
  const [disputeContractId, setDisputeContractId] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState("");
  const [disputeDetails, setDisputeDetails] = useState("");

  function addMilestoneRow() {
    setMilestones((prev) => [
      ...prev,
      { title: "", description: "", amount: 1000, dueDate: "" },
    ]);
  }

  function updateRow(idx: number, field: string, value: string | number) {
    setMilestones((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m))
    );
  }

  async function createContract(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/contracts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coderUsername, title, summary, milestones }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not create contract");
      return;
    }
    setShowNew(false);
    setTitle("");
    setSummary("");
    router.refresh();
  }

  async function updateMilestone(contractId: string, milestoneId: string, status: string) {
    await fetch(`/api/contracts/${contractId}/milestones`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ milestoneId, status }),
    });
    router.refresh();
  }

  async function submitDispute(e: React.FormEvent) {
    e.preventDefault();
    if (!disputeContractId) return;
    const res = await fetch("/api/disputes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contractId: disputeContractId,
        reason: disputeReason,
        details: disputeDetails,
      }),
    });
    if (res.ok) {
      setDisputeContractId(null);
      setDisputeReason("");
      setDisputeDetails("");
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Contracts & Milestones</h1>
          <p className="text-sm text-slate-400">
            Track scoped deliverables, milestone payouts, disputes, and printable invoices.
          </p>
        </div>
        {role === "CLIENT" && (
          <button
            onClick={() => setShowNew(!showNew)}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" /> New Contract
          </button>
        )}
      </div>

      {showNew && role === "CLIENT" && (
        <form onSubmit={createContract} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="text-lg font-bold text-white">Create Milestone Contract</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <input
              required
              value={coderUsername}
              onChange={(e) => setCoderUsername(e.target.value)}
              placeholder="Coder username (e.g. amina-k)"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contract Title"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <textarea
            required
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Scope summary..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Milestones</span>
              <button type="button" onClick={addMilestoneRow} className="text-xs font-semibold text-emerald-400">
                + Add Milestone
              </button>
            </div>
            {milestones.map((m, idx) => (
              <div key={idx} className="grid gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 md:grid-cols-12">
                <input
                  required
                  value={m.title}
                  onChange={(e) => updateRow(idx, "title", e.target.value)}
                  placeholder="Milestone title"
                  className="md:col-span-4 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  value={m.description}
                  onChange={(e) => updateRow(idx, "description", e.target.value)}
                  placeholder="Deliverable description"
                  className="md:col-span-5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white"
                />
                <input
                  required
                  type="number"
                  value={m.amount}
                  onChange={(e) => updateRow(idx, "amount", Number(e.target.value))}
                  placeholder="Amount $"
                  className="md:col-span-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white"
                />
                {milestones.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setMilestones((prev) => prev.filter((_, i) => i !== idx))}
                    className="md:col-span-1 flex items-center justify-center text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <button className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950">
            Launch Contract
          </button>
        </form>
      )}

      {initialContracts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-400">
          No active contracts yet.
        </div>
      ) : (
        <div className="space-y-6">
          {initialContracts.map((contract) => {
            const paidSum = contract.milestones
              .filter((m) => m.status === "PAID")
              .reduce((s, m) => s + m.amount, 0);
            const pct = Math.round((paidSum / Math.max(contract.totalAmount, 1)) * 100);

            return (
              <div key={contract.id} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-emerald-400" />
                      <h2 className="text-xl font-bold text-white">{contract.title}</h2>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      Client: @{contract.client.username} · Coder:{" "}
                      {contract.coder.profile?.fullName || `@${contract.coder.username}`}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                      {contract.status} · ${contract.totalAmount.toLocaleString()}
                    </span>
                    <Link
                      href={`/contracts/${contract.id}/invoice`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/40"
                    >
                      <Printer className="h-3.5 w-3.5" /> Invoice
                    </Link>
                    <button
                      onClick={() =>
                        setDisputeContractId(disputeContractId === contract.id ? null : contract.id)
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                    >
                      <AlertTriangle className="h-3.5 w-3.5" /> Dispute
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-300">{contract.summary}</p>

                <div>
                  <div className="mb-1 flex justify-between text-xs text-slate-400">
                    <span>Paid Progress</span>
                    <span>
                      ${paidSum.toLocaleString()} / ${contract.totalAmount.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  {contract.milestones.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">
                          #{m.order} · {m.title}
                        </p>
                        <p className="text-xs text-slate-400">{m.description}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-emerald-400">${m.amount}</span>
                        <span className="rounded-md bg-slate-900 px-2 py-1 text-xs font-semibold text-slate-300">
                          {m.status}
                        </span>

                        {role === "CODER" && (
                          <>
                            <button
                              onClick={() => updateMilestone(contract.id, m.id, "IN_PROGRESS")}
                              className="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800"
                            >
                              Start
                            </button>
                            <button
                              onClick={() => updateMilestone(contract.id, m.id, "SUBMITTED")}
                              className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                            >
                              Submit Work
                            </button>
                          </>
                        )}

                        {role === "CLIENT" && (
                          <>
                            <button
                              onClick={() => updateMilestone(contract.id, m.id, "APPROVED")}
                              className="rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => updateMilestone(contract.id, m.id, "PAID")}
                              className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                            >
                              Mark Paid
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {disputeContractId === contract.id && (
                  <form onSubmit={submitDispute} className="space-y-2 rounded-xl border border-rose-500/30 bg-slate-950 p-4">
                    <p className="text-xs font-bold uppercase text-rose-300">Open Escrow / Scope Dispute</p>
                    <input
                      required
                      value={disputeReason}
                      onChange={(e) => setDisputeReason(e.target.value)}
                      placeholder="Short reason (e.g. Missed Milestone 2 scope)"
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white"
                    />
                    <textarea
                      required
                      rows={2}
                      value={disputeDetails}
                      onChange={(e) => setDisputeDetails(e.target.value)}
                      placeholder="Explain the issue for admin review..."
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white"
                    />
                    <button className="rounded-lg bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white">
                      Submit Dispute
                    </button>
                  </form>
                )}

                {contract.disputes.length > 0 && (
                  <div className="space-y-2 border-t border-slate-800 pt-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-rose-300">
                      Disputes ({contract.disputes.length})
                    </p>
                    {contract.disputes.map((d) => (
                      <div key={d.id} className="rounded-xl border border-rose-500/20 bg-slate-950 p-3 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-white">
                            {d.reason} (by @{d.author.username})
                          </span>
                          <span className="rounded bg-rose-500/15 px-2 py-0.5 font-semibold text-rose-300">
                            {d.status}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-300">{d.details}</p>
                        {d.resolution && (
                          <p className="mt-1 text-emerald-300">Resolution: {d.resolution}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}