import { PrismaClient } from "@prisma/client";
import { generateWebhookSecret } from "../src/lib/webhooks";

const prisma = new PrismaClient();

async function main() {
  const amina = await prisma.user.findUnique({
    where: { username: "amina-k" },
    include: { profile: true },
  });

  if (amina?.profile) {
    const slotCount = await prisma.availabilitySlot.count({ where: { profileId: amina.profile.id } });
    if (slotCount === 0) {
      await prisma.availabilitySlot.createMany({
        data: [
          { profileId: amina.profile.id, dayOfWeek: "Monday", startTime: "09:00", endTime: "17:00", timezone: "UTC+3" },
          { profileId: amina.profile.id, dayOfWeek: "Wednesday", startTime: "10:00", endTime: "18:00", timezone: "UTC+3" },
          { profileId: amina.profile.id, dayOfWeek: "Friday", startTime: "09:00", endTime: "15:00", timezone: "UTC+3" },
        ],
      });
    }
  }

  const devon = await prisma.user.findUnique({
    where: { username: "devon-brooks" },
    include: { profile: true },
  });
  if (devon?.profile) {
    const slotCount = await prisma.availabilitySlot.count({ where: { profileId: devon.profile.id } });
    if (slotCount === 0) {
      await prisma.availabilitySlot.createMany({
        data: [
          { profileId: devon.profile.id, dayOfWeek: "Tuesday", startTime: "08:00", endTime: "16:00", timezone: "UTC-6" },
          { profileId: devon.profile.id, dayOfWeek: "Thursday", startTime: "08:00", endTime: "16:00", timezone: "UTC-6" },
        ],
      });
    }
  }

  const client = await prisma.user.findUnique({ where: { email: "client@acme.io" } });
  if (client) {
    const whCount = await prisma.webhookEndpoint.count({ where: { userId: client.id } });
    if (whCount === 0) {
      await prisma.webhookEndpoint.create({
        data: {
          userId: client.id,
          url: "https://example.com/webhooks/devgig",
          events: "gig.proposal.created,milestone.updated,webhook.test",
          secret: generateWebhookSecret(),
          active: true,
        },
      });
    }
  }

  console.log("Phase 7 seed complete (availability slots & webhook endpoints)!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });