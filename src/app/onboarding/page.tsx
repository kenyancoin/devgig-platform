import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { OnboardingWizard } from "@/components/OnboardingWizard";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const session = await getSession();
  if (!session) redirect("/auth");
  if (session.role !== "CODER") redirect("/dashboard");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      profile: {
        include: {
          skills: true,
          projects: true,
        },
      },
    },
  });

  if (!user || !user.profile) redirect("/dashboard");

  return <OnboardingWizard username={user.username} initialProfile={user.profile} />;
}