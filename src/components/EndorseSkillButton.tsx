"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ThumbsUp } from "lucide-react";

export function EndorseSkillButton({
  skillId,
  initialCount,
  initialEndorsed,
  canEndorse,
}: {
  skillId: string;
  initialCount: number;
  initialEndorsed: boolean;
  canEndorse: boolean;
}) {
  const router = useRouter();
  const [count, setCount] = useState(initialCount);
  const [endorsed, setEndorsed] = useState(initialEndorsed);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (!canEndorse) return;
    setLoading(true);
    const res = await fetch("/api/skills/endorse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skillId }),
    });
    setLoading(false);
    if (res.ok) {
      const data = await res.json();
      setEndorsed(data.endorsed);
      setCount(data.count);
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!canEndorse || loading}
      title={canEndorse ? "Endorse this skill" : "Endorsements"}
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ${
        endorsed
          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
          : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700"
      } disabled:cursor-default`}
    >
      <ThumbsUp className="h-3 w-3" />
      {count}
    </button>
  );
}