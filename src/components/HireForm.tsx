"use client";

import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";

export function HireForm({
  profileId,
  coderName,
  availability,
}: {
  profileId: string;
  coderName: string;
  availability: string;
}) {
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [company, setCompany] = useState("");
  const [budget, setBudget] = useState("$2,000 - $5,000");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    const res = await fetch("/api/hire", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, clientName, clientEmail, company, budget, message }),
    });

    const data = await res.json();
    if (!res.ok) {
      setStatus("error");
      setErrorMsg(data.error || "Failed to send proposal");
      return;
    }

    setStatus("sent");
    setClientName("");
    setClientEmail("");
    setCompany("");
    setMessage("");
  }

  if (status === "sent") {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
        <h3 className="mt-2 font-bold text-white">Gig Proposal Sent!</h3>
        <p className="mt-1 text-sm text-slate-300">
          {coderName} will see your inquiry in their Coder Studio dashboard.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-4 text-xs font-semibold text-emerald-400 underline"
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
      <h3 className="text-lg font-bold text-white">Hire {coderName}</h3>
      {availability === "NOT_AVAILABLE" && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
          This coder is currently marked as Booked, but you can still send a future inquiry.
        </p>
      )}

      <input
        required
        value={clientName}
        onChange={(e) => setClientName(e.target.value)}
        placeholder="Your Name"
        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
      />
      <input
        required
        type="email"
        value={clientEmail}
        onChange={(e) => setClientEmail(e.target.value)}
        placeholder="Your Work Email"
        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
      />
      <input
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        placeholder="Company / Startup (Optional)"
        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
      />
      <input
        required
        value={budget}
        onChange={(e) => setBudget(e.target.value)}
        placeholder="Estimated Budget (e.g. $3,000 fixed or $80/hr)"
        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
      />
      <textarea
        required
        rows={4}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Describe your project scope, timeline, and tech stack..."
        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
      />

      {status === "error" && <p className="text-xs text-rose-400">{errorMsg}</p>}

      <button
        disabled={status === "submitting"}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
      >
        <Send className="h-4 w-4" />
        {status === "submitting" ? "Sending..." : "Send Gig Proposal"}
      </button>
    </form>
  );
}