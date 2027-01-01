import { describe, expect, it } from "vitest";
import { validateRequiredServiceDocuments } from "../../src/utils/serviceDocumentValidation.js";

describe("validateRequiredServiceDocuments", () => {
  it("returns empty when every key has files", () => {
    const docs = { photo: [{}], pan_card: [{}] };
    expect(validateRequiredServiceDocuments(docs, ["photo", "pan_card"])).toBe("");
  });

  it("returns Upload message for the first missing slot", () => {
    expect(validateRequiredServiceDocuments({ photo: [] }, ["photo"])).toMatch(/^Upload:/);
  });
});