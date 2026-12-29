import { describe, expect, it } from "vitest";
import { createSessionToken, verifySessionToken } from "@/lib/auth";
import { AVAILABILITY_LABELS, SKILL_CATEGORIES } from "@/lib/constants";

describe("Auth Session Tokens", () => {
  it("creates and verifies a valid coder session token", () => {
    const token = createSessionToken({
      userId: "user_123",
      username: "amina-k",
      role: "CODER",
    });
    const decoded = verifySessionToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.userId).toBe("user_123");
    expect(decoded?.username).toBe("amina-k");
    expect(decoded?.role).toBe("CODER");
  });

  it("rejects tampered tokens", () => {
    const token = createSessionToken({ userId: "u1", username: "dev", role: "CLIENT" });
    const tampered = token.slice(0, -3) + "xyz";
    expect(verifySessionToken(tampered)).toBeNull();
  });

  it("rejects malformed tokens", () => {
    expect(verifySessionToken("not-a-valid-token")).toBeNull();
  });
});

describe("Platform Constants", () => {
  it("contains all availability states and skill categories", () => {
    expect(AVAILABILITY_LABELS.AVAILABLE).toBe("Available for Hire");
    expect(SKILL_CATEGORIES).toContain("Language");
    expect(SKILL_CATEGORIES.length).toBeGreaterThanOrEqual(5);
  });
});