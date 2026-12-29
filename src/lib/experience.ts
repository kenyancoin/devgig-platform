export interface ExperienceEntry {
  id: string;
  company: string;
  roleTitle: string;
  period: string;
  summary: string;
  isCurrent: boolean;
}

export function sortExperiences(items: ExperienceEntry[]): ExperienceEntry[] {
  return [...items].sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent));
}