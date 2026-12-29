import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  DollarSign,
  Globe,
  ExternalLink,
  Code2,
  Award,
  Star,
  Layers,
  MessageSquare,
  ShieldCheck,
  Clock,
  Eye,
  ArrowUpRight,
  Calendar,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AvailabilityBadge } from "@/components/CoderDirectory";
import { HireForm } from "@/components/HireForm";
import { BookmarkButton } from "@/components/BookmarkButton";
import { ReviewSection } from "@/components/ReviewSection";
import { EndorseSkillButton } from "@/components/EndorseSkillButton";

export const dynamic = "force-dynamic";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export default async function CoderProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const session = await getSession();

  const user = await prisma.user.findUnique({
    where: { username },
    include: {
      profile: {
        include: {
          skills: {
            include: { endorsements: { select: { endorserId: true } } },
            orderBy: { proficiency: "desc" },
          },
          availabilitySlots: true,
          projects: { orderBy: [{ featured: "desc" }, { createdAt: "desc" }] },
          reviews: {
            include: { author: { select: { username: true } } },
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });

  if (!user || !user.profile) notFound();
  const { profile } = user;

  let viewsCount = profile.profileViews;
  if (!session || session.userId !== user.id) {
    const updated = await prisma.profile.update({
      where: { id: profile.id },
      data: { profileViews: { increment: 1 } },
      select: { profileViews: true },
    });
    viewsCount = updated.profileViews;
  }

  const existingBookmark = session
    ? await prisma.bookmark.findUnique({
        where: { clientId_profileId: { clientId: session.userId, profileId: profile.id } },
      })
    : null;

  const avgRating =
    profile.reviews.length > 0
      ? (profile.reviews.reduce((sum, r) => sum + r.rating, 0) / profile.reviews.length).toFixed(1)
      : null;

  const serializedReviews = profile.reviews.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
  }));

  const canEndorse = Boolean(session && session.userId !== user.id);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-8">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-extrabold text-white">{profile.fullName}</h1>
                {profile.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" /> Verified Engineer
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-400">@{user.username}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <AvailabilityBadge status={profile.availability} />
              <BookmarkButton
                profileId={profile.id}
                initialBookmarked={Boolean(existingBookmark)}
                isAuthenticated={Boolean(session)}
              />
              {session?.userId !== user.id && (
                <Link
                  href={`/messages?to=${user.username}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/40"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-emerald-400" />
                  Message
                </Link>
              )}
            </div>
          </div>

          <p className="mt-4 text-lg font-medium text-emerald-300">{profile.headline}</p>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">{profile.bio}</p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {profile.engagementTypes.split(",").map((et) => (
              <span
                key={et}
                className="rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-300"
              >
                Open to: {et.trim()}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-5 border-t border-slate-800 pt-5 text-sm text-slate-300">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-slate-500" /> {profile.location}
            </span>
            <span className="flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-emerald-400" /> <strong>${profile.hourlyRate}</strong>/hr
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-slate-500" /> {profile.weeklyHours} hrs/wk
            </span>
            <span className="flex items-center gap-1.5">
              <Award className="h-4 w-4 text-slate-500" /> {profile.yearsExperience} yrs exp
            </span>
            <span className="flex items-center gap-1.5 text-slate-400">
              <Eye className="h-4 w-4 text-slate-500" /> {viewsCount} views
            </span>
            {avgRating && (
              <span className="flex items-center gap-1 text-amber-300">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {avgRating} ({profile.reviews.length})
              </span>
            )}
            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-emerald-400 hover:underline"
              >
                <GitHubIcon className="h-4 w-4" /> GitHub
              </a>
            )}
            {profile.websiteUrl && (
              <a
                href={profile.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-emerald-400 hover:underline"
              >
                <Globe className="h-4 w-4" /> Website
              </a>
            )}
          </div>
        </div>

        {/* Weekly Availability Schedule */}
        {profile.availabilitySlots.length > 0 && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-white">
              <Calendar className="h-5 w-5 text-emerald-400" /> Weekly Bookable Windows
            </h2>
            <div className="flex flex-wrap gap-2">
              {profile.availabilitySlots.map((slot) => (
                <span
                  key={slot.id}
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-slate-200"
                >
                  <strong className="text-emerald-300">{slot.dayOfWeek}</strong> · {slot.startTime}–
                  {slot.endTime} ({slot.timezone})
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Skills Matrix + Endorsements */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
            <Code2 className="h-5 w-5 text-emerald-400" /> Technical Skills
          </h2>
          {profile.skills.length === 0 ? (
            <p className="text-sm text-slate-400">No skills added yet.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.skills.map((skill) => {
                const isEndorsed = Boolean(
                  session && skill.endorsements.some((e) => e.endorserId === session.userId)
                );
                return (
                  <div key={skill.id} className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-semibold text-white">
                        {skill.name}{" "}
                        <span className="ml-1 rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-400">
                          {skill.category}
                        </span>
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400">
                          {skill.years}y · {skill.proficiency}%
                        </span>
                        <EndorseSkillButton
                          skillId={skill.id}
                          initialCount={skill.endorsements.length}
                          initialEndorsed={isEndorsed}
                          canEndorse={canEndorse}
                        />
                      </div>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${skill.proficiency}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Works & Projects */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">Works & Projects ({profile.projects.length})</h2>
          {profile.projects.length === 0 ? (
            <p className="text-sm text-slate-400">No portfolio projects published yet.</p>
          ) : (
            <div className="grid gap-4">
              {profile.projects.map((proj) => (
                <div key={proj.id} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/coders/${user.username}/projects/${proj.id}`}
                        className="text-lg font-bold text-white hover:text-emerald-400"
                      >
                        {proj.title}
                      </Link>
                      <p className="text-sm text-emerald-300/90">{proj.tagline}</p>
                    </div>
                    {proj.featured && (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm text-slate-300">{proj.description}</p>

                  {proj.caseStudy && (
                    <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                        <Layers className="h-3.5 w-3.5" /> Architecture & Engineering Case Study
                      </p>
                      <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-300">
                        {proj.caseStudy}
                      </p>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {proj.techStack.split(",").map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-300"
                      >
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold">
                    <div className="flex gap-4">
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Live Demo
                        </a>
                      )}
                      {proj.repoUrl && (
                        <a
                          href={proj.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-slate-300 hover:underline"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" /> Source Code
                        </a>
                      )}
                    </div>
                    <Link
                      href={`/coders/${user.username}/projects/${proj.id}`}
                      className="inline-flex items-center gap-1 text-emerald-300 hover:underline"
                    >
                      Project Deep-Dive <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <ReviewSection
          profileId={profile.id}
          initialReviews={serializedReviews}
          canReview={Boolean(session && session.userId !== user.id)}
        />
      </div>

      <aside className="lg:col-span-4">
        <div className="sticky top-20">
          <HireForm
            profileId={profile.id}
            coderName={profile.fullName}
            availability={profile.availability}
          />
        </div>
      </aside>
    </div>
  );
}