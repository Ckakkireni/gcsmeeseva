import { describe, expect, it } from "vitest";
import {
  humanizeFieldLabel,
  parseAttachmentSummary,
  parseFormFieldsMeta,
} from "../../src/utils/adminSubmissionMeta.js";

describe("adminSubmissionMeta", () => {
  it("parses attachment summary JSON", () => {
    const raw = JSON.stringify([{ docKey: "pan", originalName: "id.pdf" }]);
    expect(parseAttachmentSummary(raw)).toEqual([{ docKey: "pan", originalName: "id.pdf" }]);
  });

  it("parses form field meta without values", () => {
    const raw = JSON.stringify([{ name: "fullName", label: "Full name", filled: true }]);
    expect(parseFormFieldsMeta(raw)[0]).toMatchObject({ name: "fullName", filled: true });
  });

  it("humanizes camelCase field keys", () => {
    expect(humanizeFieldLabel("applicantName")).toBe("Applicant Name");
  });
});