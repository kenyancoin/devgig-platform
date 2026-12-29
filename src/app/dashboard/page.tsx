import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { computeCoderAnalytics } from "@/lib/analytics";
import { DashboardClient } from "@/components/DashboardClient";
import { ClientDashboard } from "@/components/ClientDashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/auth");
  if (session.role === "ADMIN") redirect("/admin");

  if (session.role === "CLIENT") {
    const [gigs, bookmarks, savedSearches] = await Promise.all([
      prisma.gig.findMany({
        where: { clientId: session.userId },
        include: { _count: { select: { proposals: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.bookmark.findMany({
        where: { clientId: session.userId },
        include: {
          profile: {
            include: {
              user: { select: { username: true } },
              skills: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.savedSearch.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return (
      <ClientDashboard
        username={session.username}
        gigs={gigs}
        bookmarks={bookmarks}
        savedSearches={savedSearches}
      />
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      profile: {
        include: {
          skills: { orderBy: { proficiency: "desc" } },
          availabilitySlots: true,
          projects: { orderBy: [{ featured: "desc" }, { createdAt: "desc" }] },
          inquiries: { orderBy: { createdAt: "desc" } },
        },
      },
      proposals: {
        include: {
          gig: { select: { id: true, title: true, budgetType: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      coderContracts: {
        include: {
          milestones: { select: { amount: true, status: true } },
        },
      },
    },
  });

  if (!user || !user.profile) redirect("/auth");

  const analytics = computeCoderAnalytics({
    profileViews: user.profile.profileViews,
    inquiries: user.profile.inquiries,
    proposals: user.proposals,
    contracts: user.coderContracts,
  });

  const serializedProfile = {
    ...user.profile,
    inquiries: user.profile.inquiries.map((i) => ({
      ...i,
      createdAt: i.createdAt.toISOString(),
    })),
  };

  const serializedProposals = user.proposals.map((p) => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
  }));

  return (
    <DashboardClient
      username={user.username}
      analytics={analytics}
      profile={serializedProfile}
      proposals={serializedProposals}
    />
  );
}