import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Layers, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { AvailabilityBadge } from "@/components/CoderDirectory";

export const dynamic = "force-dynamic";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ username: string; projectId: string }>;
}) {
  const { username, projectId } = await params;

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      profile: {
        include: {
          user: { select: { username: true } },
        },
      },
    },
  });

  if (!project || project.profile.user.username !== username) notFound();

  const coder = project.profile;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href={`/coders/${username}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to {coder.fullName}&apos;s Profile
      </Link>

      <article className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/50 p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white">{project.title}</h1>
            <p className="mt-1 text-base font-medium text-emerald-300">{project.tagline}</p>
          </div>
          {project.featured && (
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
              Featured Project
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {project.techStack.split(",").map((t) => (
            <span
              key={t}
              className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1 text-xs font-medium text-slate-200"
            >
              {t.trim()}
            </span>
          ))}
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Overview</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-200">
            {project.description}
          </p>
        </div>

        {project.caseStudy && (
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-400">
              <Layers className="h-4 w-4" /> Technical Architecture & Case Study
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {project.caseStudy}
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-4 border-t border-slate-800 pt-5 text-sm font-semibold">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-slate-950 hover:bg-emerald-400"
            >
              <ExternalLink className="h-4 w-4" /> Open Live Demo
            </a>
          )}
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-white hover:border-emerald-500/40"
            >
              <GitHubIcon className="h-4 w-4" /> View Repository
            </a>
          )}
        </div>
      </article>

      {/* Author Hire Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-lg font-bold text-white">{coder.fullName}</p>
            {coder.verified && <ShieldCheck className="h-4 w-4 text-emerald-400" />}
          </div>
          <p className="text-xs text-slate-400">
            ${coder.hourlyRate}/hr · {coder.weeklyHours} hrs/wk
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <AvailabilityBadge status={coder.availability} />
          <Link
            href={`/coders/${username}`}
            className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Hire {coder.fullName.split(" ")[0]}
          </Link>
        </div>
      </div>
    </div>
  );
}