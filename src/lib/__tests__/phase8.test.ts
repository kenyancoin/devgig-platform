import { describe, expect, it } from "vitest";
import { canManageOrgMembers, slugifyOrgName } from "@/lib/teams";
import { sortExperiences } from "@/lib/experience";

describe("Team Organization Helpers", () => {
  it("slugifies organization names cleanly", () => {
    expect(slugifyOrgName("Acme Cloud Labs!")).toBe("acme-cloud-labs");
    expect(slugifyOrgName("  DevOps & Co.  ")).toBe("devops-co");
  });

  it("restricts member management to OWNER role", () => {
    expect(canManageOrgMembers("OWNER")).toBe(true);
    expect(canManageOrgMembers("RECRUITER")).toBe(false);
    expect(canManageOrgMembers("VIEWER")).toBe(false);
  });
});

describe("Experience Timeline Sorter", () => {
  it("places current roles first", () => {
    const sorted = sortExperiences([
      { id: "1", company: "OldCo", roleTitle: "Dev", period: "2020-2022", summary: "...", isCurrent: false },
      { id: "2", company: "NowCo", roleTitle: "Lead", period: "2024-Present", summary: "...", isCurrent: true },
    ]);
    expect(sorted[0].company).toBe("NowCo");
  });
});