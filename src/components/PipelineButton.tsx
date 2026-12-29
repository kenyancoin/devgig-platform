"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Columns3, Check } from "lucide-react";

export function PipelineButton({
  profileId,
  initialInPipeline,
}: {
  profileId: string;
  initialInPipeline: boolean;
}) {
  const router = useRouter();
  const [added, setAdded] = useState(initialInPipeline);
  const [loading, setLoading] = useState(false);

  async function addToPipeline() {
    setLoading(true);
    const res = await fetch("/api/pipeline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, stage: "SOURCED" }),
    });
    setLoading(false);
    if (res.ok) {
      setAdded(true);
      router.refresh();
    }
  }

  return (
    <button
      onClick={addToPipeline}
      disabled={loading || added}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
        added
          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
          : "border-slate-700 bg-slate-900 text-slate-200 hover:border-emerald-500/40"
      }`}
    >
      {added ? <Check className="h-3.5 w-3.5" /> : <Columns3 className="h-3.5 w-3.5 text-emerald-400" />}
      {added ? "In Pipeline" : "Add to Pipeline"}
    </button>
  );
}