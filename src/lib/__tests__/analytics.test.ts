import { describe, expect, it } from "vitest";
import { computeCoderAnalytics } from "@/lib/analytics";

describe("Coder Analytics Calculator", () => {
  it("computes revenue, acceptance rate, and views", () => {
    const summary = computeCoderAnalytics({
      profileViews: 120,
      inquiries: [{ status: "ACCEPTED" }, { status: "PENDING" }],
      proposals: [{ status: "SHORTLISTED" }, { status: "SUBMITTED" }],
      contracts: [
        {
          milestones: [
            { amount: 1500, status: "PAID" },
            { amount: 2000, status: "IN_PROGRESS" },
          ],
        },
      ],
    });

    expect(summary.profileViews).toBe(120);
    expect(summary.inquiryAcceptanceRate).toBe(50);
    expect(summary.wonProposals).toBe(1);
    expect(summary.earnedRevenue).toBe(1500);
    expect(summary.pendingMilestoneRevenue).toBe(2000);
  });
});