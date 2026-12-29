"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";

export function BookmarkButton({
  profileId,
  initialBookmarked,
  isAuthenticated,
}: {
  profileId: string;
  initialBookmarked: boolean;
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId }),
    });
    setLoading(false);
    if (res.ok) {
      const data = await res.json();
      setBookmarked(data.bookmarked);
      router.refresh();
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
        bookmarked
          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
          : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600"
      }`}
    >
      <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? "fill-emerald-400 text-emerald-400" : ""}`} />
      {bookmarked ? "Shortlisted" : "Shortlist"}
    </button>
  );
}