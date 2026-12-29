import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const client = await prisma.user.findUnique({ where: { email: "client@acme.io" } });
  const coder = await prisma.user.findUnique({ where: { email: "amina@devgig.io" } });

  if (!client || !coder) {
    console.log("Run prisma/seed.ts first if demo users are missing.");
    return;
  }

  const [participantAId, participantBId] = [client.id, coder.id].sort();

  const existingConvo = await prisma.conversation.findUnique({
    where: { participantAId_participantBId: { participantAId, participantBId } },
  });

  if (!existingConvo) {
    await prisma.conversation.create({
      data: {
        participantAId,
        participantBId,
        subject: "Multi-Tenant SaaS Billing Portal",
        messages: {
          create: [
            {
              senderId: client.id,
              body: "Hi Amina! We loved your PayFlow Ledger case study. Are you available to start Milestone 1 next Monday?",
            },
            {
              senderId: coder.id,
              body: "Hi Acme team! Yes, I am available for hire and ready to kick off Monday. I can structure the Stripe webhook idempotency layer first.",
            },
          ],
        },
      },
    });
  }

  const existingContracts = await prisma.contract.count({
    where: { clientId: client.id, coderId: coder.id },
  });

  if (existingContracts === 0) {
    await prisma.contract.create({
      data: {
        clientId: client.id,
        coderId: coder.id,
        title: "Stripe Multi-Tenant Billing & Webhook Architecture",
        summary: "End-to-end subscription tiering, metered usage API, and reconciliation dashboard.",
        totalAmount: 4500,
        status: "ACTIVE",
        milestones: {
          create: [
            {
              order: 1,
              title: "Database Schema & Idempotent Webhook Engine",
              description: "Set up subscription tables, Stripe signature verification, and retry-safe event handlers.",
              amount: 1500,
              dueDate: "2027-01-10",
              status: "PAID",
            },
            {
              order: 2,
              title: "Usage Metering & Customer Portal",
              description: "Implement plan upgrade/downgrade flows and real-time usage charts.",
              amount: 1500,
              dueDate: "2027-01-20",
              status: "SUBMITTED",
            },
            {
              order: 3,
              title: "E2E Tests & Production Rollout",
              description: "Playwright checkout tests, monitoring alerts, and handoff docs.",
              amount: 1500,
              dueDate: "2027-01-30",
              status: "IN_PROGRESS",
            },
          ],
        },
      },
    });
  }

  console.log("Phase 3 additive seed complete (Conversations, Messages, Contracts & Milestones)!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });