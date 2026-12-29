import { describe, expect, it } from "vitest";
import {
  generateWebhookSecret,
  signWebhookPayload,
  verifyWebhookSignature,
} from "@/lib/webhooks";
import { isValidSlotRange, calculateSlotHours } from "@/lib/availability";

describe("Webhook HMAC Signing", () => {
  it("generates secrets and verifies valid signatures", () => {
    const secret = generateWebhookSecret();
    expect(secret.startsWith("whsec_")).toBe(true);

    const payload = JSON.stringify({ event: "milestone.updated", amount: 1500 });
    const sig = signWebhookPayload(secret, payload);
    expect(verifyWebhookSignature(secret, payload, sig)).toBe(true);
    expect(verifyWebhookSignature(secret, payload + " ", sig)).toBe(false);
  });
});

describe("Availability Calendar Helpers", () => {
  it("validates HH:MM time ranges and totals weekly hours", () => {
    expect(isValidSlotRange("09:00", "17:00")).toBe(true);
    expect(isValidSlotRange("17:00", "09:00")).toBe(false);
    expect(isValidSlotRange("25:00", "26:00")).toBe(false);

    const hours = calculateSlotHours([
      { startTime: "09:00", endTime: "17:00" },
      { startTime: "10:00", endTime: "13:30" },
    ]);
    expect(hours).toBe(11.5);
  });
});