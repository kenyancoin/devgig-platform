"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Code2, Briefcase } from "lucide-react";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<"CODER" | "CLIENT">("CODER");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [headline, setHeadline] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const payload =
      mode === "login"
        ? { email, password }
        : { email, password, username, role, fullName, headline };

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Authentication failed");
      return;
    }

    if (mode === "register" && data.role === "CODER") {
      router.push("/onboarding");
    } else if (data.role === "ADMIN") {
      router.push("/admin");
    } else {
      router.push("/dashboard");
    }
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-800 bg-slate-900/60 p-8">
      <div className="mb-6 flex rounded-xl border border-slate-800 bg-slate-950 p-1">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`flex-1 rounded-lg py-2 text-sm font-semibold ${
            mode === "login" ? "bg-emerald-500 text-slate-950" : "text-slate-400"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setMode("register")}
          className={`flex-1 rounded-lg py-2 text-sm font-semibold ${
            mode === "register" ? "bg-emerald-500 text-slate-950" : "text-slate-400"
          }`}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === "register" && (
          <>
            <div className="grid grid-cols-2 gap-2 pb-1">
              <button
                type="button"
                onClick={() => setRole("CODER")}
                className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-semibold transition ${
                  role === "CODER"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                    : "border-slate-800 bg-slate-950 text-slate-400"
                }`}
              >
                <Code2 className="h-4 w-4" />
                I&apos;m a Coder
              </button>
              <button
                type="button"
                onClick={() => setRole("CLIENT")}
                className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-semibold transition ${
                  role === "CLIENT"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                    : "border-slate-800 bg-slate-950 text-slate-400"
                }`}
              >
                <Briefcase className="h-4 w-4" />
                I&apos;m a Client
              </button>
            </div>

            {role === "CODER" && (
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            )}

            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={role === "CODER" ? "Username (e.g. jane-dev)" : "Company / Username (e.g. acme-inc)"}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />

            {role === "CODER" && (
              <input
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Headline (e.g. Full-Stack TypeScript Engineer)"
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            )}
          </>
        )}

        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
        />
        <input
          required
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
        />

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <button
          disabled={loading}
          className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
        >
          {loading
            ? "Please wait..."
            : mode === "login"
            ? "Sign In"
            : role === "CODER"
            ? "Create Coder Profile"
            : "Create Client Account"}
        </button>
      </form>

      <div className="mt-6 space-y-1.5 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-400">
        <p>
          Demo Coder: <code className="text-emerald-400">amina@devgig.io</code> /{" "}
          <code className="text-emerald-400">password123</code>
        </p>
        <p>
          Demo Client: <code className="text-emerald-400">client@acme.io</code> /{" "}
          <code className="text-emerald-400">password123</code>
        </p>
        <p>
          Demo Admin: <code className="text-emerald-400">admin@devgig.io</code> /{" "}
          <code className="text-emerald-400">password123</code>
        </p>
      </div>
    </div>
  );
}