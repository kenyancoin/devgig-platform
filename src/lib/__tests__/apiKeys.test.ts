import { describe, expect, it } from "vitest";
import { generateApiKey, hashApiKey } from "@/lib/apiKeys";

describe("Developer API Key Helpers", () => {
  it("generates prefixed API keys and deterministic SHA-256 hashes", () => {
    const { rawKey, keyPrefix, keyHash } = generateApiKey();
    expect(rawKey.startsWith("dg_live_")).toBe(true);
    expect(rawKey.startsWith(keyPrefix)).toBe(true);
    expect(keyHash).toBe(hashApiKey(rawKey));
    expect(keyHash).toHaveLength(64);
  });

  it("generates unique keys on successive calls", () => {
    const a = generateApiKey();
    const b = generateApiKey();
    expect(a.rawKey).not.toBe(b.rawKey);
    expect(a.keyHash).not.toBe(b.keyHash);
  });
});