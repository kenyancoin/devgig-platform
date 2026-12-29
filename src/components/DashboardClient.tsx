"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Save,
  Inbox,
  Star,
  Briefcase,
  Check,
  X,
  Eye,
  Download,
  DollarSign,
  TrendingUp,
  Award,
  Sparkles,
  Calendar,
} from "lucide-react";
import { SKILL_CATEGORIES } from "@/lib/constants";
import { DAYS_OF_WEEK, calculateSlotHours } from "@/lib/availability";
import type { CoderAnalyticsSummary } from "@/lib/analytics";

interface CoderDashboardProps {
  username: string;
  analytics: CoderAnalyticsSummary;
  profile: {
    id: string;
    fullName: string;
    headline: string;
    bio: string;
    location: string;
    hourlyRate: number;
    yearsExperience: number;
    weeklyHours: number;
    engagementTypes: string;
    availability: string;
    githubUrl: string | null;
    websiteUrl: string | null;
    skills: { id: string; name: string; category: string; proficiency: number; years: number }[];
    availabilitySlots: {
      id: string;
      dayOfWeek: string;
      startTime: string;
      endTime: string;
      timezone: string;
    }[];
    projects: {
      id: string;
      title: string;
      tagline: string;
      description: string;
      caseStudy: string | null;
      techStack: string;
      liveUrl: string | null;
      repoUrl: string | null;
      featured: boolean;
    }[];
    inquiries: {
      id: string;
      clientName: string;
      clientEmail: string;
      company: string | null;
      budget: string;
      message: string;
      status: string;
      createdAt: string;
    }[];
  };
  proposals: {
    id: string;
    proposedRate: number;
    estimatedTime: string;
    status: string;
    createdAt: string;
    gig: { id: string; title: string; budgetType: string };
  }[];
}

export function DashboardClient({ username, analytics, profile, proposals }: CoderDashboardProps) {
  const router = useRouter();

  const [fullName, setFullName] = useState(profile.fullName);
  const [headline, setHeadline] = useState(profile.headline);
  const [bio, setBio] = useState(profile.bio);
  const [location, setLocation] = useState(profile.location);
  const [hourlyRate, setHourlyRate] = useState(profile.hourlyRate);
  const [yearsExperience, setYearsExperience] = useState(profile.yearsExperience);
  const [weeklyHours, setWeeklyHours] = useState(profile.weeklyHours);
  const [engagementTypes, setEngagementTypes] = useState(profile.engagementTypes);
  const [availability, setAvailability] = useState(profile.availability);
  const [githubUrl, setGithubUrl] = useState(profile.githubUrl || "");
  const [websiteUrl, setWebsiteUrl] = useState(profile.websiteUrl || "");
  const [saveMsg, setSaveMsg] = useState("");

  // Skill form
  const [skillName, setSkillName] = useState("");
  const [skillCategory, setSkillCategory] = useState<string>("Language");
  const [skillProf, setSkillProf] = useState(85);
  const [skillYears, setSkillYears] = useState(2);

  // Availability Slot form
  const [slotDay, setSlotDay] = useState<string>("Monday");
  const [slotStart, setSlotStart] = useState("09:00");
  const [slotEnd, setSlotEnd] = useState("17:00");
  const [slotTz, setSlotTz] = useState("UTC+3");
  const [slotError, setSlotError] = useState("");

  // Project form
  const [projTitle, setProjTitle] = useState("");
  const [projTagline, setProjTagline] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [projCaseStudy, setProjCaseStudy] = useState("");
  const [projTech, setProjTech] = useState("");
  const [projLive, setProjLive] = useState("");
  const [projRepo, setProjRepo] = useState("");
  const [projFeatured, setProjFeatured] = useState(false);

  // GitHub Importer
  const [ghUser, setGhUser] = useState("");
  const [ghMsg, setGhMsg] = useState("");
  const [ghLoading, setGhLoading] = useState(false);

  async function quickStatusChange(nextStatus: string) {
    setAvailability(nextStatus);
    setSaveMsg("Updating availability...");
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ availability: nextStatus }),
    });
    setSaveMsg(res.ok ? "Availability updated!" : "Failed to update status.");
    router.refresh();
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaveMsg("Saving...");
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        headline,
        bio,
        location,
        hourlyRate,
        yearsExperience,
        weeklyHours,
        engagementTypes,
        availability,
        githubUrl,
        websiteUrl,
      }),
    });
    setSaveMsg(res.ok ? "Profile & availability saved!" : "Error saving profile.");
    router.refresh();
  }

  async function addSkill(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: skillName,
        category: skillCategory,
        proficiency: skillProf,
        years: skillYears,
      }),
    });
    if (res.ok) {
      setSkillName("");
      router.refresh();
    }
  }

  async function deleteSkill(id: string) {
    await fetch(`/api/skills?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function addAvailabilitySlot(e: React.FormEvent) {
    e.preventDefault();
    setSlotError("");
    const res = await fetch("/api/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dayOfWeek: slotDay,
        startTime: slotStart,
        endTime: slotEnd,
        timezone: slotTz,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setSlotError(data.error || "Invalid slot");
      return;
    }
    router.refresh();
  }

  async function deleteSlot(id: string) {
    await fetch(`/api/availability?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function addProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: projTitle,
        tagline: projTagline,
        description: projDesc,
        caseStudy: projCaseStudy,
        techStack: projTech,
        liveUrl: projLive,
        repoUrl: projRepo,
        featured: projFeatured,
      }),
    });
    if (res.ok) {
      setProjTitle("");
      setProjTagline("");
      setProjDesc("");
      setProjCaseStudy("");
      setProjTech("");
      setProjLive("");
      setProjRepo("");
      setProjFeatured(false);
      router.refresh();
    }
  }

  async function importFromGithub(e: React.FormEvent) {
    e.preventDefault();
    if (!ghUser.trim()) return;
    setGhLoading(true);
    setGhMsg("");
    const res = await fetch("/api/github/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ githubUsername: ghUser.trim() }),
    });
    const data = await res.json();
    setGhLoading(false);
    if (!res.ok) {
      setGhMsg(data.error || "GitHub import failed");
      return;
    }
    setGhMsg(`Imported ${data.importedCount} repo(s) from GitHub!`);
    setGhUser("");
    router.refresh();
  }

  async function toggleProjectFeatured(id: string, current: boolean) {
    await fetch("/api/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, featured: !current }),
    });
    router.refresh();
  }

  async function deleteProject(id: string) {
    await fetch(`/api/projects?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function updateInquiryStatus(id: string, status: "REVIEWED" | "ACCEPTED" | "DECLINED") {
    await fetch(`/api/hire/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  const totalSlotHours = calculateSlotHours(profile.availabilitySlots);

  return (
    <div className="space-y-8">
      {/* Header + 1-Click Availability Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-white">Coder Studio</h1>
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:border-emerald-500/40"
            >
              <Sparkles className="h-3.5 w-3.5" /> Setup Wizard
            </Link>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Manage your public portfolio (
            <Link href={`/coders/${username}`} className="text-emerald-400 hover:underline">
              @{username}
            </Link>
            ), skills, works, and hire availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { value: "AVAILABLE", label: "Available for Hire" },
            { value: "OPEN_TO_OFFERS", label: "Open to Offers" },
            { value: "NOT_AVAILABLE", label: "Booked" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => quickStatusChange(opt.value)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                availability === opt.value
                  ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
                  : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Analytics KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Profile Views</span>
            <Eye className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">{analytics.profileViews}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Earned Revenue</span>
            <DollarSign className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">
            ${analytics.earnedRevenue.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400">
            +${analytics.pendingMilestoneRevenue.toLocaleString()} in active milestones
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Inquiry Acceptance</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">{analytics.inquiryAcceptanceRate}%</p>
          <p className="text-[11px] text-slate-400">
            {analytics.acceptedInquiries} / {analytics.totalInquiries} inquiries
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Shortlisted / Won Bids</span>
            <Award className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">
            {analytics.wonProposals} / {analytics.totalProposals}
          </p>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={saveProfile} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <h2 className="text-lg font-bold text-white">Profile Details & Capacity</h2>
        <div className="grid gap-4 md:grid-cols-2">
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
            placeholder="Headline"
            className="md:col-span-2 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
          />
          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs text-slate-400">
              Rate ($/hr)
              <input
                type="number"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="text-xs text-slate-400">
              Exp (yrs)
              <input
                type="number"
                value={yearsExperience}
                onChange={(e) => setYearsExperience(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="text-xs text-slate-400">
              Hrs / Week
              <input
                type="number"
                min={0}
                max={80}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="GitHub URL"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="Personal Website URL"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <input
            value={engagementTypes}
            onChange={(e) => setEngagementTypes(e.target.value)}
            placeholder="Engagement Types (e.g. Contract,Freelance,Full-Time)"
            className="md:col-span-2 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
          />
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Your engineering bio..."
            className="md:col-span-2 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <div className="flex items-center gap-4">
          <button className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400">
            <Save className="h-4 w-4" />
            Save Profile
          </button>
          {saveMsg && <span className="text-sm text-emerald-400">{saveMsg}</span>}
        </div>
      </form>

      {/* Weekly Bookable Slots Manager */}
      <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">Weekly Availability Calendar</h2>
          </div>
          <span className="text-xs font-semibold text-emerald-300">
            {totalSlotHours} hrs/week scheduled
          </span>
        </div>

        <form onSubmit={addAvailabilitySlot} className="grid gap-2 sm:grid-cols-5">
          <select
            value={slotDay}
            onChange={(e) => setSlotDay(e.target.value)}
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
          >
            {DAYS_OF_WEEK.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <input
            value={slotStart}
            onChange={(e) => setSlotStart(e.target.value)}
            placeholder="09:00"
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            value={slotEnd}
            onChange={(e) => setSlotEnd(e.target.value)}
            placeholder="17:00"
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            value={slotTz}
            onChange={(e) => setSlotTz(e.target.value)}
            placeholder="UTC+3"
            className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <button className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-800 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-500 hover:text-slate-950">
            <Plus className="h-4 w-4" /> Add Slot
          </button>
        </form>
        {slotError && <p className="text-xs text-rose-400">{slotError}</p>}

        <div className="flex flex-wrap gap-2">
          {profile.availabilitySlots.map((slot) => (
            <div
              key={slot.id}
              className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200"
            >
              <span>
                <strong>{slot.dayOfWeek}</strong> {slot.startTime}–{slot.endTime} ({slot.timezone})
              </span>
              <button onClick={() => deleteSlot(slot.id)} className="text-slate-500 hover:text-rose-400">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Skills & Projects Managers */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <h2 className="text-lg font-bold text-white">Skills Matrix</h2>
          <form onSubmit={addSkill} className="grid grid-cols-2 gap-2">
            <input
              required
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              placeholder="Skill (e.g. TypeScript)"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <select
              value={skillCategory}
              onChange={(e) => setSkillCategory(e.target.value)}
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={100}
              value={skillProf}
              onChange={(e) => setSkillProf(Number(e.target.value))}
              placeholder="Proficiency %"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <input
              type="number"
              min={1}
              max={30}
              value={skillYears}
              onChange={(e) => setSkillYears(Number(e.target.value))}
              placeholder="Years"
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <button className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 py-2 text-sm font-semibold text-white hover:bg-slate-700">
              <Plus className="h-4 w-4" /> Add Skill
            </button>
          </form>

          <div className="space-y-2">
            {profile.skills.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-sm"
              >
                <div>
                  <span className="font-semibold text-white">{s.name}</span>{" "}
                  <span className="text-xs text-slate-400">
                    ({s.category} · {s.proficiency}% · {s.years}y)
                  </span>
                </div>
                <button onClick={() => deleteSkill(s.id)} className="text-slate-500 hover:text-rose-400">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <h2 className="text-lg font-bold text-white">Works & Projects Portfolio</h2>

          <form onSubmit={importFromGithub} className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-3">
            <p className="text-xs font-semibold text-emerald-400">Import Public Repos from GitHub</p>
            <div className="flex gap-2">
              <input
                value={ghUser}
                onChange={(e) => setGhUser(e.target.value)}
                placeholder="GitHub username (e.g. vercel)"
                className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-white"
              />
              <button
                disabled={ghLoading}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                <Download className="h-3.5 w-3.5" /> {ghLoading ? "Importing..." : "Import"}
              </button>
            </div>
            {ghMsg && <p className="text-xs text-emerald-300">{ghMsg}</p>}
          </form>

          <form onSubmit={addProject} className="space-y-2">
            <input
              required
              value={projTitle}
              onChange={(e) => setProjTitle(e.target.value)}
              placeholder="Project Title"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <input
              required
              value={projTagline}
              onChange={(e) => setProjTagline(e.target.value)}
              placeholder="One-line summary"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <textarea
              required
              rows={2}
              value={projDesc}
              onChange={(e) => setProjDesc(e.target.value)}
              placeholder="What you built and impact..."
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <textarea
              rows={2}
              value={projCaseStudy}
              onChange={(e) => setProjCaseStudy(e.target.value)}
              placeholder="Architecture / Technical Case Study (optional)"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <input
              required
              value={projTech}
              onChange={(e) => setProjTech(e.target.value)}
              placeholder="Tech stack (comma separated: Next.js,Prisma,Stripe)"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                value={projLive}
                onChange={(e) => setProjLive(e.target.value)}
                placeholder="Live URL (optional)"
                className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                value={projRepo}
                onChange={(e) => setProjRepo(e.target.value)}
                placeholder="Repo URL (optional)"
                className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={projFeatured}
                onChange={(e) => setProjFeatured(e.target.checked)}
              />
              Mark as Featured Project
            </label>
            <button className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-800 py-2 text-sm font-semibold text-white hover:bg-slate-700">
              <Plus className="h-4 w-4" /> Add Project Work
            </button>
          </form>

          <div className="space-y-2">
            {profile.projects.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm"
              >
                <div>
                  <p className="font-semibold text-white">{p.title}</p>
                  <p className="text-xs text-slate-400">{p.techStack}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleProjectFeatured(p.id, p.featured)}
                    title="Toggle Featured"
                    className={p.featured ? "text-amber-400" : "text-slate-600 hover:text-amber-300"}
                  >
                    <Star className={`h-4 w-4 ${p.featured ? "fill-amber-400" : ""}`} />
                  </button>
                  <button onClick={() => deleteProject(p.id)} className="text-slate-500 hover:text-rose-400">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hire Inquiries Inbox */}
      <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="flex items-center gap-2">
          <Inbox className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">
            Incoming Direct Hire Inquiries ({profile.inquiries.length})
          </h2>
        </div>
        {profile.inquiries.length === 0 ? (
          <p className="text-sm text-slate-400">No direct hire inquiries yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {profile.inquiries.map((inq) => (
              <div key={inq.id} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{inq.clientName}</p>
                    <p className="text-xs text-slate-400">
                      {inq.clientEmail} {inq.company ? `· ${inq.company}` : ""}
                    </p>
                  </div>
                  <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                    {inq.budget}
                  </span>
                </div>
                <p className="text-sm text-slate-300">{inq.message}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                  <span className="text-xs font-semibold text-slate-400">
                    Status: <strong className="text-white">{inq.status}</strong>
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => updateInquiryStatus(inq.id, "REVIEWED")}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800"
                    >
                      <Eye className="h-3 w-3" /> Mark Read
                    </button>
                    <button
                      onClick={() => updateInquiryStatus(inq.id, "ACCEPTED")}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-1 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/25"
                    >
                      <Check className="h-3 w-3" /> Accept
                    </button>
                    <button
                      onClick={() => updateInquiryStatus(inq.id, "DECLINED")}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2 py-1 text-xs font-semibold text-rose-400 hover:bg-rose-500/25"
                    >
                      <X className="h-3 w-3" /> Decline
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submitted Gig Proposals */}
      <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white">My Gig Board Proposals ({proposals.length})</h2>
          </div>
          <Link href="/gigs" className="text-xs font-semibold text-emerald-400 hover:underline">
            Browse Open Gigs →
          </Link>
        </div>
        {proposals.length === 0 ? (
          <p className="text-sm text-slate-400">You haven&apos;t applied to any gigs yet.</p>
        ) : (
          <div className="space-y-2">
            {proposals.map((prop) => (
              <div
                key={prop.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm"
              >
                <div>
                  <Link href={`/gigs/${prop.gig.id}`} className="font-semibold text-white hover:text-emerald-400">
                    {prop.gig.title}
                  </Link>
                  <p className="text-xs text-slate-400">
                    Bid: ${prop.proposedRate} ({prop.gig.budgetType}) · Timeline: {prop.estimatedTime}
                  </p>
                </div>
                <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-semibold text-emerald-300">
                  {prop.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}