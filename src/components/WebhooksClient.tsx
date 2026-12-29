"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Webhook, Plus, Trash2, Send, CheckCircle2, XCircle, Key } from "lucide-react";
import { WEBHOOK_EVENTS } from "@/lib/webhooks";

interface DeliveryItem {
  id: string;
  event: string;
  statusCode: number | null;
  success: boolean;
  responseBody: string | null;
  createdAt: string;
}

interface EndpointItem {
  id: string;
  url: string;
  events: string;
  secret: string;
  active: boolean;
  createdAt: string;
  deliveries: DeliveryItem[];
}

export function WebhooksClient({ initialEndpoints }: { initialEndpoints: EndpointItem[] }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>([
    "gig.proposal.created",
    "milestone.updated",
    "webhook.test",
  ]);
  const [error, setError] = useState("");
  const [testingId, setTestingId] = useState<string | null>(null);

  function toggleEvent(ev: string) {
    setSelectedEvents((prev) =>
      prev.includes(ev) ? prev.filter((x) => x !== ev) : [...prev, ev]
    );
  }

  async function addEndpoint(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (selectedEvents.length === 0) {
      setError("Select at least one event");
      return;
    }
    const res = await fetch("/api/webhooks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, events: selectedEvents.join(",") }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not create webhook");
      return;
    }
    setUrl("");
    router.refresh();
  }

  async function toggleActive(id: string, active: boolean) {
    await fetch("/api/webhooks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, active: !active }),
    });
    router.refresh();
  }

  async function deleteEndpoint(id: string) {
    await fetch(`/api/webhooks?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function sendTest(endpointId: string) {
    setTestingId(endpointId);
    await fetch("/api/webhooks/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpointId }),
    });
    setTestingId(null);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div>
          <div className="flex items-center gap-2">
            <Webhook className="h-5 w-5 text-emerald-400" />
            <h1 className="text-2xl font-bold text-white">Outgoing Webhooks</h1>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Receive HMAC-SHA256 signed JSON events when proposals, milestones, or availability change.
          </p>
        </div>
        <Link
          href="/settings/api"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/40"
        >
          <Key className="h-3.5 w-3.5 text-emerald-400" /> API Keys
        </Link>
      </div>

      <form onSubmit={addEndpoint} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <h2 className="text-lg font-bold text-white">Register Webhook Endpoint</h2>
        <input
          required
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://your-app.com/api/webhooks/devgig"
          className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
        />

        <div className="flex flex-wrap gap-2">
          {WEBHOOK_EVENTS.map((ev) => (
            <label
              key={ev}
              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-mono ${
                selectedEvents.includes(ev)
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border-slate-800 bg-slate-950 text-slate-400"
              }`}
            >
              <input
                type="checkbox"
                checked={selectedEvents.includes(ev)}
                onChange={() => toggleEvent(ev)}
              />
              {ev}
            </label>
          ))}
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}
        <button className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400">
          <Plus className="h-4 w-4" /> Add Endpoint
        </button>
      </form>

      <div className="space-y-4">
        {initialEndpoints.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 p-10 text-center text-sm text-slate-400">
            No webhook endpoints registered yet.
          </div>
        ) : (
          initialEndpoints.map((ep) => (
            <div key={ep.id} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-bold text-white">{ep.url}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Signing Secret: <code className="text-emerald-300">{ep.secret}</code>
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Events: {ep.events}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => sendTest(ep.id)}
                    disabled={testingId === ep.id}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 hover:text-slate-950"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {testingId === ep.id ? "Sending..." : "Test Event"}
                  </button>
                  <button
                    onClick={() => toggleActive(ep.id, ep.active)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      ep.active
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {ep.active ? "Active" : "Paused"}
                  </button>
                  <button
                    onClick={() => deleteEndpoint(ep.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {ep.deliveries.length > 0 && (
                <div className="space-y-1.5 border-t border-slate-800 pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Recent Deliveries
                  </p>
                  {ep.deliveries.map((d) => (
                    <div
                      key={d.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        {d.success ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-rose-400" />
                        )}
                        <span className="font-mono text-white">{d.event}</span>
                        <span className="text-slate-400">
                          {d.statusCode ? `HTTP ${d.statusCode}` : d.responseBody || "Error"}
                        </span>
                      </div>
                      <span className="text-slate-500">{d.createdAt.slice(0, 16).replace("T", " ")}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}