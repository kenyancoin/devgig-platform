"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  LayoutDashboard,
  UserPlus,
  Briefcase,
  PlusCircle,
  MessageSquare,
  FileText,
  Bell,
  ShieldCheck,
  Key,
  Building2,
  Wallet,
  Columns3,
} from "lucide-react";

function DevGigLogo() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-9 w-9 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="navDgViolet" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="50%" stopColor="#d946ef" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="#131021" />
      <rect x="2.5" y="2.5" width="59" height="59" rx="15.5" stroke="url(#navDgViolet)" strokeWidth="3" />
      <path d="M23 21L13 32L23 43" stroke="#a78bfa" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M41 21L51 32L41 43" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="32" r="4.5" fill="url(#navDgViolet)" />
    </svg>
  );
}

export function Navbar({
  username,
  role,
  unreadNotifications = 0,
}: {
  username: string | null;
  role: string | null;
  unreadNotifications?: number;
}) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-violet-500/20 bg-[#09080f]/85 backdrop-blur-md print:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-white">
          <DevGigLogo />
          <span style={{ fontFamily: "var(--font-heading)" }} className="text-xl font-extrabold tracking-tight">
            Dev<span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-amber-300 bg-clip-text text-transparent">Gig</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-1.5 text-sm">
          <Link
            href="/"
            className="rounded-lg px-2.5 py-2 text-slate-300 hover:bg-violet-950/50 hover:text-white"
          >
            Coders
          </Link>
          <Link
            href="/gigs"
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-slate-300 hover:bg-violet-950/50 hover:text-white"
          >
            <Briefcase className="h-4 w-4 text-violet-400" />
            <span className="hidden sm:inline">Gigs</span>
          </Link>

          {username ? (
            <>
              <Link
                href="/messages"
                title="Messages"
                className="flex items-center gap-1 rounded-lg px-2 py-2 text-slate-300 hover:bg-violet-950/50 hover:text-white"
              >
                <MessageSquare className="h-4 w-4 text-slate-400" />
                <span className="hidden lg:inline">Messages</span>
              </Link>
              <Link
                href="/contracts"
                title="Contracts"
                className="flex items-center gap-1 rounded-lg px-2 py-2 text-slate-300 hover:bg-violet-950/50 hover:text-white"
              >
                <FileText className="h-4 w-4 text-slate-400" />
                <span className="hidden lg:inline">Contracts</span>
              </Link>
              {role === "CLIENT" && (
                <Link
                  href="/pipeline"
                  title="Hiring Pipeline"
                  className="rounded-lg p-2 text-slate-300 hover:bg-violet-950/50 hover:text-white"
                >
                  <Columns3 className="h-4 w-4 text-fuchsia-400" />
                </Link>
              )}
              {role === "CODER" && (
                <Link
                  href="/settings/payouts"
                  title="Payouts & Earnings"
                  className="rounded-lg p-2 text-slate-300 hover:bg-violet-950/50 hover:text-white"
                >
                  <Wallet className="h-4 w-4 text-amber-400" />
                </Link>
              )}
              <Link
                href="/teams"
                title="Team Workspaces"
                className="rounded-lg p-2 text-slate-300 hover:bg-violet-950/50 hover:text-white"
              >
                <Building2 className="h-4 w-4" />
              </Link>
              <Link
                href="/settings/api"
                title="Developer API & Webhooks"
                className="rounded-lg p-2 text-slate-300 hover:bg-violet-950/50 hover:text-white"
              >
                <Key className="h-4 w-4" />
              </Link>
              <Link
                href="/notifications"
                title="Notifications"
                className="relative rounded-lg p-2 text-slate-300 hover:bg-violet-950/50 hover:text-white"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-fuchsia-500 px-1 text-[10px] font-bold text-white">
                    {unreadNotifications > 9 ? "9+" : unreadNotifications}
                  </span>
                )}
              </Link>

              {role === "CLIENT" && (
                <Link
                  href="/gigs/new"
                  className="hidden xl:flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-2 font-medium text-violet-300 hover:bg-violet-500/20"
                >
                  <PlusCircle className="h-4 w-4" />
                  Post Gig
                </Link>
              )}

              {role === "ADMIN" ? (
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-400 px-3 py-2 font-semibold text-slate-950 hover:opacity-90"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-400 px-3 py-2 font-semibold text-slate-950 hover:opacity-90"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {role === "CLIENT" ? "Hub" : "Studio"}
                </Link>
              )}

              <button
                onClick={handleLogout}
                title="Sign out"
                className="rounded-lg border border-violet-500/20 p-2 text-slate-400 hover:border-violet-400/50 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-400 px-3.5 py-2 font-semibold text-slate-950 hover:opacity-90"
            >
              <UserPlus className="h-4 w-4" />
              Sign In / Join
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}