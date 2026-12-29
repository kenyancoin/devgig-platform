import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const amina = await prisma.user.findUnique({ where: { username: "amina-k" }, include: { profile: true } });
  const devon = await prisma.user.findUnique({ where: { username: "devon-brooks" }, include: { profile: true } });
  const client = await prisma.user.findUnique({ where: { email: "client@acme.io" } });

  if (amina) {
    const methodCount = await prisma.payoutMethod.count({ where: { userId: amina.id } });
    if (methodCount === 0) {
      await prisma.payoutMethod.createMany({
        data: [
          {
            userId: amina.id,
            type: "MPESA",
            label: "M-Pesa Business Settlement",
            details: "+254 7XX XXX 890 (KES Instant)",
            isDefault: true,
          },
          {
            userId: amina.id,
            type: "BANK_TRANSFER",
            label: "USD Multi-Currency Wire",
            details: "SWIFT: KCBLKENX · Acct ending 4421",
            isDefault: false,
          },
        ],
      });
    }
  }

  if (client && amina?.profile && devon?.profile) {
    await prisma.pipelineCandidate.upsert({
      where: { clientId_profileId: { clientId: client.id, profileId: amina.profile.id } },
      update: {},
      create: {
        clientId: client.id,
        profileId: amina.profile.id,
        stage: "HIRED",
        notes: "Active Stripe Billing contract in progress.",
      },
    });
    await prisma.pipelineCandidate.upsert({
      where: { clientId_profileId: { clientId: client.id, profileId: devon.profile.id } },
      update: {},
      create: {
        clientId: client.id,
        profileId: devon.profile.id,
        stage: "INTERVIEWING",
        notes: "Strong Go & EKS background; technical call scheduled.",
      },
    });
  }

  console.log("Phase 9 seed complete (payout methods & client hiring pipeline)!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });