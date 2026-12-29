"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, ExternalLink } from "lucide-react";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}

export function NotificationsClient({
  initialNotifications,
}: {
  initialNotifications: NotificationItem[];
}) {
  const router = useRouter();

  async function markOne(id: string) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  async function markAll() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    router.refresh();
  }

  const unreadCount = initialNotifications.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center gap-2.5">
          <Bell className="h-5 w-5 text-emerald-400" />
          <div>
            <h1 className="text-2xl font-bold text-white">Notifications</h1>
            <p className="text-xs text-slate-400">{unreadCount} unread alert{unreadCount === 1 ? "" : "s"}</p>
          </div>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:border-emerald-500/40"
          >
            <CheckCheck className="h-4 w-4" /> Mark all as read
          </button>
        )}
      </div>

      {initialNotifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-400">
          You&apos;re all caught up! No notifications yet.
        </div>
      ) : (
        <div className="space-y-2.5">
          {initialNotifications.map((n) => (
            <div
              key={n.id}
              className={`flex flex-wrap items-start justify-between gap-3 rounded-2xl border p-4 transition ${
                n.read
                  ? "border-slate-800/80 bg-slate-900/30 text-slate-400"
                  : "border-emerald-500/30 bg-slate-900/80 text-white"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-slate-950 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-400">
                    {n.type}
                  </span>
                  <p className="text-sm font-semibold">{n.title}</p>
                </div>
                <p className="text-xs text-slate-300">{n.body}</p>
                <p className="text-[11px] text-slate-500">{n.createdAt.slice(0, 16).replace("T", " ")}</p>
              </div>

              <div className="flex items-center gap-2">
                {n.link && (
                  <Link
                    href={n.link}
                    onClick={() => !n.read && markOne(n.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 hover:text-slate-950"
                  >
                    Open <ExternalLink className="h-3 w-3" />
                  </Link>
                )}
                {!n.read && (
                  <button
                    onClick={() => markOne(n.id)}
                    className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}