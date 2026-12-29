import { describe, expect, it } from "vitest";
import { calculateAvailableBalance, PIPELINE_STAGES } from "@/lib/payouts";

describe("Coder Payout Balance Math", () => {
  it("subtracts payout requests from paid milestones without going negative", () => {
    const res = calculateAvailableBalance({
      paidMilestones: [{ amount: 1500 }, { amount: 2000 }],
      payoutRequests: [{ amount: 1000 }],
    });
    expect(res.totalEarned).toBe(3500);
    expect(res.totalWithdrawn).toBe(1000);
    expect(res.availableBalance).toBe(2500);
  });

  it("clamps available balance at 0 if withdrawals exceed earned", () => {
    const res = calculateAvailableBalance({
      paidMilestones: [{ amount: 500 }],
      payoutRequests: [{ amount: 800 }],
    });
    expect(res.availableBalance).toBe(0);
  });
});

describe("Hiring Pipeline Stages", () => {
  it("has all 4 ordered stages", () => {
    expect(PIPELINE_STAGES).toEqual(["SOURCED", "INTERVIEWING", "OFFER_SENT", "HIRED"]);
  });
});