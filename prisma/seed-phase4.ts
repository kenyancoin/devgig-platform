import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  await prisma.user.upsert({
    where: { email: "admin@devgig.io" },
    update: { role: "ADMIN" },
    create: {
      email: "admin@devgig.io",
      username: "devgig-admin",
      role: "ADMIN",
      passwordHash,
    },
  });

  // Mark 2 coders as Verified Engineers
  for (const uname of ["amina-k", "devon-brooks"]) {
    const u = await prisma.user.findUnique({ where: { username: uname }, include: { profile: true } });
    if (u?.profile) {
      await prisma.profile.update({
        where: { id: u.profile.id },
        data: { verified: true },
      });
    }
  }

  // Seed sample notifications if none exist
  const amina = await prisma.user.findUnique({ where: { username: "amina-k" } });
  if (amina) {
    const count = await prisma.notification.count({ where: { userId: amina.id } });
    if (count === 0) {
      await prisma.notification.createMany({
        data: [
          {
            userId: amina.id,
            type: "SYSTEM",
            title: "Verified Engineer Badge Awarded",
            body: "Your profile and project portfolio have been verified by the DevGig review team.",
            link: "/coders/amina-k",
          },
          {
            userId: amina.id,
            type: "INQUIRY",
            title: "New Direct Hire Inquiry",
            body: "Sarah Lin from FintechCo sent a $4,500 fixed project proposal.",
            link: "/dashboard",
          },
        ],
      });
    }
  }

  console.log("Phase 4 seed complete! Admin login: admin@devgig.io / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });