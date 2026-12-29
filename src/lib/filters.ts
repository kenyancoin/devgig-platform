export interface CoderCardData {
  id: string;
  fullName: string;
  headline: string;
  bio: string;
  location: string;
  hourlyRate: number;
  yearsExperience: number;
  weeklyHours?: number;
  engagementTypes?: string;
  availability: string;
  verified?: boolean;
  profileViews?: number;
  user: { username: string };
  skills: { id: string; name: string; proficiency: number }[];
  projects: { id: string; title: string; tagline: string; techStack: string }[];
  reviews?: { rating: number }[];
}

export type SortOption = "DEFAULT" | "RATE_ASC" | "RATE_DESC" | "EXPERIENCE" | "RATING";

export function getAverageRating(reviews?: { rating: number }[]): number {
  if (!reviews || reviews.length === 0) return 0;
  return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
}

export function filterAndSortCoders(
  coders: CoderCardData[],
  opts: {
    query: string;
    availability: string;
    maxRate: number;
    verifiedOnly: boolean;
    sortBy: SortOption;
  }
): CoderCardData[] {
  const q = opts.query.trim().toLowerCase();

  const filtered = coders.filter((c) => {
    if (opts.availability !== "ALL" && c.availability !== opts.availability) return false;
    if (opts.maxRate > 0 && c.hourlyRate > opts.maxRate) return false;
    if (opts.verifiedOnly && !c.verified) return false;
    if (q) {
      const hay = [
        c.fullName,
        c.headline,
        c.location,
        c.engagementTypes || "",
        c.user.username,
        ...c.skills.map((s) => s.name),
        ...c.projects.map((p) => `${p.title} ${p.techStack}`),
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (opts.sortBy === "RATE_ASC") {
    sorted.sort((a, b) => a.hourlyRate - b.hourlyRate);
  } else if (opts.sortBy === "RATE_DESC") {
    sorted.sort((a, b) => b.hourlyRate - a.hourlyRate);
  } else if (opts.sortBy === "EXPERIENCE") {
    sorted.sort((a, b) => b.yearsExperience - a.yearsExperience);
  } else if (opts.sortBy === "RATING") {
    sorted.sort((a, b) => getAverageRating(b.reviews) - getAverageRating(a.reviews));
  } else {
    sorted.sort((a, b) => Number(Boolean(b.verified)) - Number(Boolean(a.verified)));
  }

  return sorted;
}

export function computeContractProgress(
  totalAmount: number,
  milestones: { amount: number; status: string }[]
) {
  const paidAmount = milestones
    .filter((m) => m.status === "PAID")
    .reduce((sum, m) => sum + m.amount, 0);
  const percentComplete =
    totalAmount > 0 ? Math.min(100, Math.round((paidAmount / totalAmount) * 100)) : 0;
  return { paidAmount, percentComplete };
}