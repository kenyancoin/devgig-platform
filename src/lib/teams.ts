export const ORG_ROLES = ["OWNER", "RECRUITER", "VIEWER"] as const;
export type OrgRole = (typeof ORG_ROLES)[number];

export function canManageOrgMembers(role: string): boolean {
  return role === "OWNER";
}

export function slugifyOrgName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}