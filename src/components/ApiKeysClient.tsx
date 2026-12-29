"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Key, Plus, Trash2, Copy, Check, Terminal, Webhook } from "lucide-react";

interface ApiKeyItem {
  id: string;
  name: string;
  keyPrefix: string;
  lastUsedAt: string | null;
  createdAt: string;
}

export function ApiKeysClient({ initialKeys }: { initialKeys: ApiKeyItem[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [newRawKey, setNewRawKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  async function createKey(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    const res = await fetch("/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      setNewRawKey(data.rawKey);
      setName("");
      router.refresh();
    }
  }

  async function revokeKey(id: string) {
    await fetch(`/api/keys?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function copyKey() {
    if (!newRawKey) return;
    await navigator.clipboard.writeText(newRawKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div>
          <div className="flex items-center gap-2">
            <Key className="h-5 w-5 text-emerald-400" />
            <h1 className="text-2xl font-bold text-white">Developer Public API Keys</h1>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Query vetted & available engineers programmatically via <code className="text-emerald-300">GET /api/v1/coders</code>.
          </p>
        </div>
        <Link
          href="/settings/webhooks"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/40"
        >
          <Webhook className="h-3.5 w-3.5 text-emerald-400" /> Webhooks
        </Link>
      </div>

      {newRawKey && (
        <div className="space-y-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Copy your API Key now — it won&apos;t be shown again
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 overflow-x-auto rounded-xl bg-slate-950 px-3.5 py-2.5 text-xs text-emerald-300">
              {newRawKey}
            </code>
            <button
              onClick={copyKey}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-3.5 py-2.5 text-xs font-semibold text-slate-950"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      )}

      <form onSubmit={createKey} className="flex gap-2 rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Key label (e.g. Recruiting Script, Portfolio Widget)"
          className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
        />
        <button
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" /> Generate Key
        </button>
      </form>

      <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <h2 className="text-lg font-bold text-white">Active Keys ({initialKeys.length})</h2>
        {initialKeys.length === 0 ? (
          <p className="text-sm text-slate-400">No API keys created yet.</p>
        ) : (
          <div className="space-y-2">
            {initialKeys.map((k) => (
              <div
                key={k.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm"
              >
                <div>
                  <p className="font-semibold text-white">{k.name}</p>
                  <p className="text-xs text-slate-400">
                    Prefix: <code>{k.keyPrefix}...</code> · Created: {k.createdAt.slice(0, 10)}
                    {k.lastUsedAt ? ` · Last used: ${k.lastUsedAt.slice(0, 10)}` : " · Never used"}
                  </p>
                </div>
                <button
                  onClick={() => revokeKey(k.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-800 px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Revoke
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Terminal className="h-4 w-4 text-emerald-400" /> Quick PowerShell Example
        </div>
        <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs text-slate-300">
{`Invoke-RestMethod -Uri "http://localhost:3000/api/v1/coders?available=true&skill=Rust" \`
  -Headers @{ Authorization = "Bearer YOUR_DG_LIVE_KEY" }`}
        </pre>
      </div>
    </div>
  );
}