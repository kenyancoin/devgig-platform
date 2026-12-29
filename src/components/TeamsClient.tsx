"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Plus, UserPlus, Trash2, Globe } from "lucide-react";
import { ORG_ROLES } from "@/lib/teams";

interface TeamItem {
  id: string;
  myRole: string;
  name: string;
  slug: string;
  website: string | null;
  description: string | null;
  members: {
    id: string;
    role: string;
    user: { id: string; username: string; role: string };
  }[];
}

export function TeamsClient({
  currentUserId,
  initialTeams,
}: {
  currentUserId: string;
  initialTeams: TeamItem[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const [inviteUser, setInviteUser] = useState<Record<string, string>>({});
  const [inviteRole, setInviteRole] = useState<Record<string, string>>({});
  const [inviteError, setInviteError] = useState<Record<string, string>>({});

  async function createTeam(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/teams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, website, description }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not create team");
      return;
    }
    setName("");
    setWebsite("");
    setDescription("");
    router.refresh();
  }

  async function inviteMember(e: React.FormEvent, orgId: string) {
    e.preventDefault();
    setInviteError((prev) => ({ ...prev, [orgId]: "" }));
    const res = await fetch("/api/teams", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organizationId: orgId,
        username: inviteUser[orgId] || "",
        role: inviteRole[orgId] || "RECRUITER",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setInviteError((prev) => ({ ...prev, [orgId]: data.error || "Invite failed" }));
      return;
    }
    setInviteUser((prev) => ({ ...prev, [orgId]: "" }));
    router.refresh();
  }

  async function removeMember(organizationId: string, userId: string) {
    await fetch(`/api/teams?organizationId=${organizationId}&userId=${userId}`, {
      method: "DELETE",
    });
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-emerald-400" />
          <h1 className="text-2xl font-bold text-white">Team Workspaces</h1>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Create company hiring organizations and collaborate with engineering leads and recruiters.
        </p>
      </div>

      <form onSubmit={createTeam} className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <h2 className="text-lg font-bold text-white">Create Organization</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Company / Team Name"
            className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
          />
          <input
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="Website URL (optional)"
            className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What your engineering team builds..."
          className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
        />
        {error && <p className="text-xs text-rose-400">{error}</p>}
        <button className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400">
          <Plus className="h-4 w-4" /> Create Team
        </button>
      </form>

      <div className="space-y-4">
        {initialTeams.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 p-10 text-center text-sm text-slate-400">
            You aren&apos;t part of any team workspace yet.
          </div>
        ) : (
          initialTeams.map((team) => (
            <div key={team.id} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-white">{team.name}</h2>
                  <p className="text-xs text-slate-400">
                    /{team.slug} · Your role: <strong className="text-emerald-300">{team.myRole}</strong>
                  </p>
                </div>
                {team.website && (
                  <a
                    href={team.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" /> Website
                  </a>
                )}
              </div>

              {team.description && <p className="text-sm text-slate-300">{team.description}</p>}

              <div className="space-y-2 border-t border-slate-800 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Team Members ({team.members.length})
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {team.members.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-white">@{m.user.username}</span>{" "}
                        <span className="text-slate-400">· {m.role}</span>
                      </div>
                      {(team.myRole === "OWNER" || m.user.id === currentUserId) && (
                        <button
                          onClick={() => removeMember(team.id, m.user.id)}
                          className="text-slate-500 hover:text-rose-400"
                          title="Remove / Leave"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {team.myRole === "OWNER" && (
                <form
                  onSubmit={(e) => inviteMember(e, team.id)}
                  className="flex flex-wrap gap-2 border-t border-slate-800 pt-4"
                >
                  <input
                    required
                    value={inviteUser[team.id] || ""}
                    onChange={(e) =>
                      setInviteUser((prev) => ({ ...prev, [team.id]: e.target.value }))
                    }
                    placeholder="Invite by username (e.g. devon-brooks)"
                    className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
                  />
                  <select
                    value={inviteRole[team.id] || "RECRUITER"}
                    onChange={(e) =>
                      setInviteRole((prev) => ({ ...prev, [team.id]: e.target.value }))
                    }
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white"
                  >
                    {ORG_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <button className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 hover:text-slate-950">
                    <UserPlus className="h-3.5 w-3.5" /> Invite
                  </button>
                  {inviteError[team.id] && (
                    <p className="w-full text-xs text-rose-400">{inviteError[team.id]}</p>
                  )}
                </form>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}