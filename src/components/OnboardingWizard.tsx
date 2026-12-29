"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Plus,
  Download,
  Rocket,
} from "lucide-react";

const QUICK_SKILLS = [
  "TypeScript",
  "React",
  "Next.js",
  "Python",
  "Go",
  "Rust",
  "PostgreSQL",
  "Docker",
  "AWS",
];

export function OnboardingWizard({
  username,
  initialProfile,
}: {
  username: string;
  initialProfile: {
    fullName: string;
    headline: string;
    bio: string;
    location: string;
    hourlyRate: number;
    weeklyHours: number;
    engagementTypes: string;
    availability: string;
    skills: { id: string; name: string; proficiency: number }[];
    projects: { id: string; title: string }[];
  };
}) {
  const router = useRouter();
  const [step, setStep] = useState(1);

  // Step 1: Identity & Availability
  const [fullName, setFullName] = useState(initialProfile.fullName);
  const [headline, setHeadline] = useState(initialProfile.headline);
  const [bio, setBio] = useState(initialProfile.bio);
  const [location, setLocation] = useState(initialProfile.location);
  const [hourlyRate, setHourlyRate] = useState(initialProfile.hourlyRate);
  const [weeklyHours, setWeeklyHours] = useState(initialProfile.weeklyHours);
  const [engagementTypes, setEngagementTypes] = useState(initialProfile.engagementTypes);
  const [availability, setAvailability] = useState(initialProfile.availability);
  const [savingStep1, setSavingStep1] = useState(false);

  // Step 2: Skills
  const [skills, setSkills] = useState(initialProfile.skills);
  const [customSkill, setCustomSkill] = useState("");
  const [proficiency, setProficiency] = useState(85);

  // Step 3: Project or GitHub
  const [projectsCount, setProjectsCount] = useState(initialProfile.projects.length);
  const [ghUser, setGhUser] = useState("");
  const [ghMsg, setGhMsg] = useState("");
  const [projTitle, setProjTitle] = useState("");
  const [projTagline, setProjTagline] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [projTech, setProjTech] = useState("Next.js,TypeScript");

  async function saveStep1() {
    setSavingStep1(true);
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        headline,
        bio,
        location,
        hourlyRate,
        weeklyHours,
        engagementTypes,
        availability,
      }),
    });
    setSavingStep1(false);
    setStep(2);
  }

  async function addQuickSkill(name: string) {
    if (!name.trim()) return;
    if (skills.some((s) => s.name.toLowerCase() === name.trim().toLowerCase())) return;
    const res = await fetch("/api/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        category: "Language",
        proficiency,
        years: 2,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setSkills((prev) => [...prev, data.skill]);
      setCustomSkill("");
    }
  }

  async function importGithubRepos(e: React.FormEvent) {
    e.preventDefault();
    setGhMsg("Importing...");
    const res = await fetch("/api/github/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ githubUsername: ghUser.trim() }),
    });
    const data = await res.json();
    if (res.ok) {
      setGhMsg(`Imported ${data.importedCount} project(s)!`);
      setProjectsCount((c) => c + data.importedCount);
    } else {
      setGhMsg(data.error || "Import failed");
    }
  }

  async function addManualProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: projTitle,
        tagline: projTagline,
        description: projDesc,
        techStack: projTech,
        featured: true,
      }),
    });
    if (res.ok) {
      setProjectsCount((c) => c + 1);
      setProjTitle("");
      setProjTagline("");
      setProjDesc("");
      setStep(4);
      router.refresh();
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Stepper Header */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div className="flex items-center gap-2 text-emerald-400">
          <Sparkles className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Coder Onboarding</span>
        </div>
        <h1 className="mt-1 text-2xl font-bold text-white">Launch your engineering portfolio</h1>
        <div className="mt-5 grid grid-cols-4 gap-2">
          {[
            { num: 1, label: "Availability" },
            { num: 2, label: "Tech Skills" },
            { num: 3, label: "Projects" },
            { num: 4, label: "Publish" },
          ].map((s) => (
            <div
              key={s.num}
              className={`rounded-xl border px-3 py-2 text-center text-xs font-semibold ${
                step === s.num
                  ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                  : step > s.num
                  ? "border-emerald-500/30 bg-slate-950 text-emerald-400"
                  : "border-slate-800 bg-slate-950 text-slate-500"
              }`}
            >
              {s.num}. {s.label}
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Identity & Availability */}
      {step === 1 && (
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="text-lg font-bold text-white">Step 1: Identity, Rate & Availability</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location & Timezone"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Headline (e.g. Senior React & Go Engineer)"
              className="sm:col-span-2 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <label className="text-xs text-slate-400">
              Hourly Rate ($ USD)
              <input
                type="number"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="text-xs text-slate-400">
              Weekly Capacity (hrs/week)
              <input
                type="number"
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="text-xs text-slate-400">
              Hire Status
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="AVAILABLE">Available for Hire</option>
                <option value="OPEN_TO_OFFERS">Open to Offers</option>
                <option value="NOT_AVAILABLE">Not Available</option>
              </select>
            </label>
            <label className="text-xs text-slate-400">
              Open Engagement Types
              <input
                value={engagementTypes}
                onChange={(e) => setEngagementTypes(e.target.value)}
                placeholder="Contract,Freelance,Full-Time"
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Short engineering bio..."
              className="sm:col-span-2 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div className="flex justify-end">
            <button
              onClick={saveStep1}
              disabled={savingStep1}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              {savingStep1 ? "Saving..." : "Save & Continue"} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Tech Skills */}
      {step === 2 && (
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="text-lg font-bold text-white">Step 2: Add Your Core Skills</h2>
          <div className="flex flex-wrap gap-2">
            {QUICK_SKILLS.map((sk) => (
              <button
                key={sk}
                type="button"
                onClick={() => addQuickSkill(sk)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-emerald-500/40 hover:text-emerald-300"
              >
                + {sk}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              placeholder="Or type custom skill (e.g. GraphQL)"
              className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white"
            />
            <input
              type="number"
              min={1}
              max={100}
              value={proficiency}
              onChange={(e) => setProficiency(Number(e.target.value))}
              className="w-24 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <button
              type="button"
              onClick={() => addQuickSkill(customSkill)}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {skills.map((s) => (
              <span
                key={s.id}
                className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300"
              >
                {s.name} ({s.proficiency}%)
              </span>
            ))}
          </div>

          <div className="flex justify-between pt-2">
            <button
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Showcase Works / Projects */}
      {step === 3 && (
        <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="text-lg font-bold text-white">
            Step 3: Showcase Your Works ({projectsCount} added)
          </h2>

          <form onSubmit={importGithubRepos} className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-4">
            <p className="text-xs font-semibold text-emerald-400">Option A: 1-Click Import from GitHub</p>
            <div className="flex gap-2">
              <input
                value={ghUser}
                onChange={(e) => setGhUser(e.target.value)}
                placeholder="Your GitHub username"
                className="flex-1 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white"
              />
              <button className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950">
                <Download className="h-3.5 w-3.5" /> Import
              </button>
            </div>
            {ghMsg && <p className="text-xs text-emerald-300">{ghMsg}</p>}
          </form>

          <form onSubmit={addManualProject} className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-400">Option B: Add a Featured Project Manually</p>
            <input
              required
              value={projTitle}
              onChange={(e) => setProjTitle(e.target.value)}
              placeholder="Project Title"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white"
            />
            <input
              required
              value={projTagline}
              onChange={(e) => setProjTagline(e.target.value)}
              placeholder="One-line summary"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white"
            />
            <textarea
              required
              rows={2}
              value={projDesc}
              onChange={(e) => setProjDesc(e.target.value)}
              placeholder="What you built..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white"
            />
            <input
              required
              value={projTech}
              onChange={(e) => setProjTech(e.target.value)}
              placeholder="Tech stack (comma separated)"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm text-white"
            />
            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300"
                >
                  Skip / Finish
                </button>
                <button className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950">
                  Save Project & Finish
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Step 4: Live! */}
      {step === 4 && (
        <div className="space-y-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
          <h2 className="text-2xl font-extrabold text-white">Your Coder Profile is Live!</h2>
          <p className="text-sm text-slate-300">
            Clients can now discover your skills, browse your projects, and see your real-time hire availability.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={`/coders/${username}`}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950"
            >
              <Rocket className="h-4 w-4" /> View Public Profile
            </Link>
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-700 bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Open Coder Studio
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}