export const PAYOUT_TYPES = ["BANK_TRANSFER", "MPESA", "PAYPAL", "USDC"] as const;
export const PIPELINE_STAGES = ["SOURCED", "INTERVIEWING", "OFFER_SENT", "HIRED"] as const;

export function calculateAvailableBalance(input: {
  paidMilestones: { amount: number }[];
  payoutRequests: { amount: number }[];
}): {
  totalEarned: number;
  totalWithdrawn: number;
  availableBalance: number;
} {
  const totalEarned = input.paidMilestones.reduce((s, m) => s + m.amount, 0);
  const totalWithdrawn = input.payoutRequests.reduce((s, p) => s + p.amount, 0);
  const availableBalance = Math.max(0, totalEarned - totalWithdrawn);
  return { totalEarned, totalWithdrawn, availableBalance };
}