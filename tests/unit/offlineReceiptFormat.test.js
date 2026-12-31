import { describe, expect, it } from "vitest";
import { buildFieldRows, fieldLabelForKey, formatBytes, maskFieldValue } from "../../offline-manager/receiptFormat.js";

describe("offline receipt format", () => {
  it("formats byte sizes", () => {
    expect(formatBytes(180)).toBe("180 B");
    expect(formatBytes(420 * 1024)).toBe("420 KB");
  });

  it("humanizes field keys", () => {
    expect(fieldLabelForKey("fullName")).toBe("Full name");
    expect(fieldLabelForKey("agentMobile")).toBe("Agent mobile");
  });

  it("masks sensitive values for display", () => {
    expect(maskFieldValue("mobile", "9876543228")).toMatch(/^98\*+28$/);
    expect(maskFieldValue("email", "alice@example.com")).toBe("a***@example.com");
    expect(maskFieldValue("remarks", "plain text")).toBe("plain text");
  });

  it("builds table rows and skips empty values", () => {
    const rows = buildFieldRows({ fullName: "Sample User", empty: "", mobile: "9876543228" });
    expect(rows).toHaveLength(2);
    expect(rows[0].label).toBe("Full name");
    expect(rows[1].label).toBe("Mobile");
  });
});