export const AVAILABILITY_LABELS: Record<string, string> = {
  AVAILABLE: "Available for Hire",
  OPEN_TO_OFFERS: "Open to Offers",
  NOT_AVAILABLE: "Booked / Not Hiring",
};

export const SKILL_CATEGORIES = [
  "Language",
  "Framework",
  "Cloud",
  "Database",
  "DevOps",
  "Mobile",
  "AI / ML",
  "Other",
] as const;

export const INQUIRY_STATUSES = [
  "PENDING",
  "REVIEWED",
  "ACCEPTED",
  "DECLINED",
] as const;

export const GIG_TIMELINES = [
  "Less than 1 week",
  "1-2 weeks",
  "2-4 weeks",
  "1-3 months",
  "3+ months / Ongoing",
] as const;