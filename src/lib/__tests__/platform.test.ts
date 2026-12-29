import { describe, expect, it } from "vitest";
import { filterAndSortCoders, computeContractProgress, CoderCardData } from "@/lib/filters";

const sampleCoders: CoderCardData[] = [
  {
    id: "1",
    fullName: "Amina Kamau",
    headline: "Rust & Next.js Engineer",
    bio: "Fintech APIs",
    location: "Nairobi",
    hourlyRate: 85,
    yearsExperience: 6,
    availability: "AVAILABLE",
    verified: true,
    user: { username: "amina-k" },
    skills: [{ id: "s1", name: "Rust", proficiency: 90 }],
    projects: [{ id: "p1", title: "PayFlow", tagline: "Ledger", techStack: "Rust,Next.js" }],
    reviews: [{ rating: 5 }],
  },
  {
    id: "2",
    fullName: "Elena Rossi",
    headline: "Frontend & WebGL",
    bio: "Design systems",
    location: "Milan",
    hourlyRate: 75,
    yearsExperience: 5,
    availability: "NOT_AVAILABLE",
    verified: false,
    user: { username: "elena-rossi" },
    skills: [{ id: "s2", name: "React", proficiency: 95 }],
    projects: [],
    reviews: [{ rating: 4 }],
  },
];

describe("Coder Directory Filters & Sorting", () => {
  it("filters by availability and skill query", () => {
    const res = filterAndSortCoders(sampleCoders, {
      query: "rust",
      availability: "AVAILABLE",
      maxRate: 0,
      verifiedOnly: true,
      sortBy: "DEFAULT",
    });
    expect(res).toHaveLength(1);
    expect(res[0].user.username).toBe("amina-k");
  });

  it("sorts by hourly rate ascending", () => {
    const res = filterAndSortCoders(sampleCoders, {
      query: "",
      availability: "ALL",
      maxRate: 0,
      verifiedOnly: false,
      sortBy: "RATE_ASC",
    });
    expect(res[0].hourlyRate).toBe(75);
    expect(res[1].hourlyRate).toBe(85);
  });
});

describe("Contract Milestone Progress", () => {
  it("calculates paid amount and percentage accurately", () => {
    const progress = computeContractProgress(3000, [
      { amount: 1500, status: "PAID" },
      { amount: 1500, status: "SUBMITTED" },
    ]);
    expect(progress.paidAmount).toBe(1500);
    expect(progress.percentComplete).toBe(50);
  });
});