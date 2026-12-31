import { describe, expect, it } from "vitest";
import { mergeSettingsMap } from "../../src/services/serviceSettingsService.js";

describe("mergeSettingsMap", () => {
  it("overrides amount and enabled from Appwrite rows", () => {
    const merged = mergeSettingsMap([
      { serviceSlug: "track-pan", label: "Track PAN", amountInr: 199, enabled: false },
    ]);
    expect(merged["track-pan"].amount).toBe(199);
    expect(merged["track-pan"].enabled).toBe(false);
  });
});