import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const amina = await prisma.user.findUnique({
    where: { username: "amina-k" },
    include: { profile: true },
  });
  if (amina?.profile) {
    const expCount = await prisma.experience.count({ where: { profileId: amina.profile.id } });
    if (expCount === 0) {
      await prisma.experience.createMany({
        data: [
          {
            profileId: amina.profile.id,
            company: "Savannah Pay",
            roleTitle: "Lead Distributed Systems Engineer",
            period: "2024 - Present",
            summary: "Architected multi-currency settlement rails processing $40M+ monthly volume in Rust and PostgreSQL.",
            isCurrent: true,
          },
          {
            profileId: amina.profile.id,
            company: "Nairobi Cloud Works",
            roleTitle: "Full-Stack TypeScript Engineer",
            period: "2021 - 2024",
            summary: "Built Next.js merchant portals, real-time analytics dashboards, and automated reconciliation tools.",
            isCurrent: false,
          },
        ],
      });
    }
  }

  const devon = await prisma.user.findUnique({
    where: { username: "devon-brooks" },
    include: { profile: true },
  });
  if (devon?.profile) {
    const expCount = await prisma.experience.count({ where: { profileId: devon.profile.id } });
    if (expCount === 0) {
      await prisma.experience.create({
        data: {
          profileId: devon.profile.id,
          company: "ScaleOps Infrastructure",
          roleTitle: "Principal Platform Engineer",
          period: "2022 - Present",
          summary: "Designed zero-downtime EKS migrations and Go Kubernetes operators across 200+ microservices.",
          isCurrent: true,
        },
      });
    }
  }

  const client = await prisma.user.findUnique({ where: { email: "client@acme.io" } });
  if (client) {
    const existingOrg = await prisma.organization.findUnique({ where: { slug: "acme-cloud-labs" } });
    if (!existingOrg) {
      await prisma.organization.create({
        data: {
          name: "Acme Cloud Labs",
          slug: "acme-cloud-labs",
          website: "https://acme.example.com",
          description: "Cloud infrastructure & developer tooling startup hiring vetted distributed systems engineers.",
          members: {
            create: {
              userId: client.id,
              role: "OWNER",
            },
          },
        },
      });
    }
  }

  console.log("Phase 8 seed complete (career experience timelines & Acme team workspace)!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });