"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Wallet, Plus, Trash2, DollarSign, Clock } from "lucide-react";
import { PAYOUT_TYPES } from "@/lib/payouts";

interface PayoutMethodItem {
  id: string;
  type: string;
  label: string;
  details: string;
  isDefault: boolean;
}

interface PayoutRequestItem {
  id: string;
  methodId: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
}

export function PayoutsClient({
  balance,
  methods,
  requests,
}: {
  balance: { totalEarned: number; totalWithdrawn: number; availableBalance: number };
  methods: PayoutMethodItem[];
  requests: PayoutRequestItem[];
}) {
  const router = useRouter();
  const [type, setType] = useState<string>("MPESA");
  const [label, setLabel] = useState("");
  const [details, setDetails] = useState("");
  const [methodError, setMethodError] = useState("");

  const [selectedMethodId, setSelectedMethodId] = useState(methods[0]?.id || "");
  const [withdrawAmount, setWithdrawAmount] = useState(
    Math.min(500, Math.max(10, balance.availableBalance))
  );
  const [withdrawMsg, setWithdrawMsg] = useState("");

  async function addMethod(e: React.FormEvent) {
    e.preventDefault();
    setMethodError("");
    const res = await fetch("/api/payouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ADD_METHOD", type, label, details }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMethodError(data.error || "Could not add payout method");
      return;
    }
    setLabel("");
    setDetails("");
    if (!selectedMethodId) setSelectedMethodId(data.method.id);
    router.refresh();
  }

  async function deleteMethod(id: string) {
    await fetch(`/api/payouts?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function requestWithdrawal(e: React.FormEvent) {
    e.preventDefault();
    setWithdrawMsg("");
    const res = await fetch("/api/payouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "REQUEST_PAYOUT",
        methodId: selectedMethodId || methods[0]?.id,
        amount: withdrawAmount,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setWithdrawMsg(data.error || "Withdrawal failed");
      return;
    }
    setWithdrawMsg("Payout request submitted!");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5 text-emerald-400" />
          <h1 className="text-2xl font-bold text-white">Payouts & Earnings Ledger</h1>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Configure M-Pesa, Bank Wire, PayPal, or USDC payout rails and withdraw released milestone funds.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <p className="text-xs text-slate-400">Total Earned (Paid Milestones)</p>
          <p className="mt-1 text-2xl font-extrabold text-white">${balance.totalEarned.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <p className="text-xs text-slate-400">Withdrawn / Processing</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-300">${balance.totalWithdrawn.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
          <p className="text-xs text-emerald-300">Available to Withdraw</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-400">
            ${balance.availableBalance.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Request Withdrawal */}
        <form onSubmit={requestWithdrawal} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <h2 className="text-lg font-bold text-white">Request Payout</h2>
          {methods.length === 0 ? (
            <p className="text-xs text-slate-400">Add a payout method first to withdraw earnings.</p>
          ) : (
            <>
              <select
                value={selectedMethodId || methods[0]?.id}
                onChange={(e) => setSelectedMethodId(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              >
                {methods.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} ({m.type})
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={10}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                placeholder="Amount ($ USD)"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
              {withdrawMsg && <p className="text-xs text-emerald-300">{withdrawMsg}</p>}
              <button
                disabled={balance.availableBalance < 10}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
              >
                <DollarSign className="h-4 w-4" /> Withdraw Funds
              </button>
            </>
          )}
        </form>

        {/* Add Payout Method */}
        <form onSubmit={addMethod} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <h2 className="text-lg font-bold text-white">Add Payout Method</h2>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
          >
            {PAYOUT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <input
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label (e.g. Safaricom M-Pesa, Equity USD)"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
          />
          <input
            required
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Account / Phone / Wallet details"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
          />
          {methodError && <p className="text-xs text-rose-400">{methodError}</p>}
          <button className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-800 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">
            <Plus className="h-4 w-4" /> Save Method
          </button>
        </form>
      </div>

      {/* Saved Methods */}
      <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <h2 className="text-lg font-bold text-white">Saved Payout Rails ({methods.length})</h2>
        {methods.map((m) => (
          <div key={m.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm">
            <div>
              <p className="font-semibold text-white">
                {m.label} <span className="ml-1 rounded bg-slate-900 px-2 py-0.5 text-[10px] text-emerald-400">{m.type}</span>
              </p>
              <p className="text-xs text-slate-400">{m.details}</p>
            </div>
            <button onClick={() => deleteMethod(m.id)} className="text-slate-500 hover:text-rose-400">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Payout History */}
      <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">Withdrawal History ({requests.length})</h2>
        </div>
        {requests.length === 0 ? (
          <p className="text-sm text-slate-400">No withdrawals requested yet.</p>
        ) : (
          requests.map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm">
              <div>
                <span className="font-bold text-white">${r.amount.toLocaleString()} {r.currency}</span>
                <span className="ml-3 text-xs text-slate-500">{r.createdAt.slice(0, 10)}</span>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                {r.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}