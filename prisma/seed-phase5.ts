import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const updates = [
    { username: "amina-k", weeklyHours: 35, engagementTypes: "Contract,Freelance,Advisory", profileViews: 248 },
    { username: "marcus-chen", weeklyHours: 20, engagementTypes: "Contract,Advisory", profileViews: 194 },
    { username: "elena-rossi", weeklyHours: 0, engagementTypes: "Contract,Full-Time", profileViews: 162 },
    { username: "devon-brooks", weeklyHours: 40, engagementTypes: "Contract,Freelance,Full-Time", profileViews: 315 },
  ];

  for (const u of updates) {
    const user = await prisma.user.findUnique({ where: { username: u.username }, include: { profile: true } });
    if (user?.profile) {
      await prisma.profile.update({
        where: { id: user.profile.id },
        data: {
          weeklyHours: u.weeklyHours,
          engagementTypes: u.engagementTypes,
          profileViews: Math.max(user.profile.profileViews, u.profileViews),
        },
      });
    }
  }

  const client = await prisma.user.findUnique({ where: { email: "client@acme.io" } });
  if (client) {
    const existing = await prisma.savedSearch.count({ where: { userId: client.id } });
    if (existing === 0) {
      await prisma.savedSearch.createMany({
        data: [
          {
            userId: client.id,
            label: "Verified Rust / Next.js Available (<$100/hr)",
            query: "Rust",
            availability: "AVAILABLE",
            maxRate: 100,
            verifiedOnly: true,
          },
          {
            userId: client.id,
            label: "Kubernetes & Go Platform Engineers",
            query: "Kubernetes",
            availability: "AVAILABLE",
            maxRate: 120,
            verifiedOnly: false,
          },
        ],
      });
    }
  }

  console.log("Phase 5 seed complete (weekly capacity, views & saved searches)!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });