import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { TeamsClient } from "@/components/TeamsClient";

export const dynamic = "force-dynamic";

export default async function TeamsPage() {
  const session = await getSession();
  if (!session) redirect("/auth");

  const memberships = await prisma.orgMember.findMany({
    where: { userId: session.userId },
    include: {
      organization: {
        include: {
          members: {
            include: { user: { select: { id: true, username: true, role: true } } },
            orderBy: { joinedAt: "asc" },
          },
        },
      },
    },
    orderBy: { joinedAt: "desc" },
  });

  const teams = memberships.map((m) => ({
    myRole: m.role,
    id: m.organization.id,
    name: m.organization.name,
    slug: m.organization.slug,
    website: m.organization.website,
    description: m.organization.description,
    members: m.organization.members.map((mem) => ({
      id: mem.id,
      role: mem.role,
      user: mem.user,
    })),
  }));

  return <TeamsClient currentUserId={session.userId} initialTeams={teams} />;
}