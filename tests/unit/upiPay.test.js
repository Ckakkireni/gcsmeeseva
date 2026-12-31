import { describe, expect, it } from "vitest";
import { buildUpiPayUri, buildUpiPaymentNote } from "../../src/utils/upiPay.js";

describe("buildUpiPayUri", () => {
  it("builds a fixed-amount UPI link with note", () => {
    const uri = buildUpiPayUri({
      pa: "9849233928@ibl",
      pn: "Ganapathi Communication & Services",
      am: 199,
      tn: "Aadhaar PVC print ref ABC123",
    });
    expect(uri.startsWith("upi://pay?")).toBe(true);
    expect(uri).toContain("pa=9849233928%40ibl");
    expect(uri).toContain("am=199.00");
    expect(uri).toContain("tn=");
  });

  it("omits amount when zero", () => {
    const uri = buildUpiPayUri({ pa: "test@ybl", am: 0 });
    expect(uri).not.toContain("am=");
  });
});

describe("buildUpiPaymentNote", () => {
  it("formats service name and reference with double hyphen", () => {
    expect(buildUpiPaymentNote("Aadhaar PVC Print", "abc123ref")).toBe("Aadhaar PVC Print -- abc123ref");
  });

  it("uses service name only when reference missing", () => {
    expect(buildUpiPaymentNote("GST Return & Filings", "")).toBe("GST Return & Filings");
  });
});