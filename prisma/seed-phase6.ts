import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const client = await prisma.user.findUnique({ where: { email: "client@acme.io" } });
  const admin = await prisma.user.findUnique({ where: { email: "admin@devgig.io" } });
  const amina = await prisma.user.findUnique({
    where: { username: "amina-k" },
    include: { profile: { include: { skills: true } } },
  });

  if (client && amina?.profile?.skills.length) {
    for (const sk of amina.profile.skills.slice(0, 2)) {
      await prisma.skillEndorsement.upsert({
        where: { skillId_endorserId: { skillId: sk.id, endorserId: client.id } },
        update: {},
        create: { skillId: sk.id, endorserId: client.id },
      });
    }
  }

  const logCount = await prisma.auditLog.count();
  if (logCount === 0) {
    await prisma.auditLog.createMany({
      data: [
        {
          userId: admin?.id ?? null,
          action: "PROFILE_VERIFIED",
          target: "amina-k",
          metadata: "Verified engineer portfolio & ledger case study",
        },
        {
          userId: client?.id ?? null,
          action: "CONTRACT_CREATED",
          target: "Stripe Multi-Tenant Billing",
          metadata: "Total value $4,500 across 3 milestones",
        },
      ],
    });
  }

  console.log("Phase 6 seed complete (skill endorsements & audit logs)!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });