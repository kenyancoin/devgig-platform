"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Columns3, Trash2, Save } from "lucide-react";
import { PIPELINE_STAGES } from "@/lib/payouts";
import { AvailabilityBadge } from "@/components/CoderDirectory";

interface CandidateItem {
  id: string;
  stage: string;
  notes: string | null;
  profile: {
    id: string;
    fullName: string;
    headline: string;
    hourlyRate: number;
    availability: string;
    user: { username: string };
    skills: { id: string; name: string }[];
  };
}

const STAGE_LABELS: Record<string, string> = {
  SOURCED: "Sourced",
  INTERVIEWING: "Interviewing",
  OFFER_SENT: "Offer Sent",
  HIRED: "Hired",
};

export function PipelineBoardClient({
  initialCandidates,
}: {
  initialCandidates: CandidateItem[];
}) {
  const router = useRouter();
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  async function moveStage(id: string, stage: string) {
    await fetch("/api/pipeline", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, stage }),
    });
    router.refresh();
  }

  async function saveNotes(id: string, stage: string) {
    await fetch("/api/pipeline", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, stage, notes: notesDraft[id] ?? "" }),
    });
    router.refresh();
  }

  async function removeCandidate(id: string) {
    await fetch(`/api/pipeline?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center gap-2">
          <Columns3 className="h-5 w-5 text-emerald-400" />
          <h1 className="text-2xl font-bold text-white">Hiring Pipeline Board</h1>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Track engineering candidates from initial sourcing through technical interviews, offers, and onboarding.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {PIPELINE_STAGES.map((stage) => {
          const columnItems = initialCandidates.filter((c) => c.stage === stage);

          return (
            <div key={stage} className="flex flex-col space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
                  {STAGE_LABELS[stage]}
                </h2>
                <span className="rounded-full bg-slate-950 px-2 py-0.5 text-xs font-semibold text-slate-300">
                  {columnItems.length}
                </span>
              </div>

              {columnItems.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">No candidates in {STAGE_LABELS[stage]}</p>
              ) : (
                <div className="space-y-3">
                  {columnItems.map((item) => (
                    <div key={item.id} className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/coders/${item.profile.user.username}`}
                            className="text-sm font-bold text-white hover:text-emerald-400"
                          >
                            {item.profile.fullName}
                          </Link>
                          <p className="text-[11px] text-slate-400">${item.profile.hourlyRate}/hr</p>
                        </div>
                        <button
                          onClick={() => removeCandidate(item.id)}
                          className="text-slate-600 hover:text-rose-400"
                          title="Remove from pipeline"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <AvailabilityBadge status={item.profile.availability} />

                      <textarea
                        rows={2}
                        value={notesDraft[item.id] ?? item.notes ?? ""}
                        onChange={(e) =>
                          setNotesDraft((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder="Interview notes..."
                        className="w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                      />

                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={item.stage}
                          onChange={(e) => moveStage(item.id, e.target.value)}
                          className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-emerald-300"
                        >
                          {PIPELINE_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {STAGE_LABELS[st]}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => saveNotes(item.id, item.stage)}
                          title="Save notes"
                          className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-emerald-500 hover:text-slate-950"
                        >
                          <Save className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}