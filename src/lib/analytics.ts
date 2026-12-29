export interface CoderAnalyticsSummary {
  profileViews: number;
  totalInquiries: number;
  acceptedInquiries: number;
  inquiryAcceptanceRate: number;
  totalProposals: number;
  wonProposals: number;
  earnedRevenue: number;
  pendingMilestoneRevenue: number;
}

export function computeCoderAnalytics(input: {
  profileViews: number;
  inquiries: { status: string }[];
  proposals: { status: string }[];
  contracts: { milestones: { amount: number; status: string }[] }[];
}): CoderAnalyticsSummary {
  const totalInquiries = input.inquiries.length;
  const acceptedInquiries = input.inquiries.filter((i) => i.status === "ACCEPTED").length;
  const inquiryAcceptanceRate =
    totalInquiries > 0 ? Math.round((acceptedInquiries / totalInquiries) * 100) : 0;

  const totalProposals = input.proposals.length;
  const wonProposals = input.proposals.filter(
    (p) => p.status === "ACCEPTED" || p.status === "SHORTLISTED"
  ).length;

  let earnedRevenue = 0;
  let pendingMilestoneRevenue = 0;

  for (const contract of input.contracts) {
    for (const m of contract.milestones) {
      if (m.status === "PAID") {
        earnedRevenue += m.amount;
      } else {
        pendingMilestoneRevenue += m.amount;
      }
    }
  }

  return {
    profileViews: input.profileViews,
    totalInquiries,
    acceptedInquiries,
    inquiryAcceptanceRate,
    totalProposals,
    wonProposals,
    earnedRevenue,
    pendingMilestoneRevenue,
  };
}