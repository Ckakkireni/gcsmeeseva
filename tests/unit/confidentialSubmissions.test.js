import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  confidentialSubmissionAllowed,
  isConfidentialSubmission,
} from "../../src/data/confidentialSubmissions.js";

describe("confidential submissions policy", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_APPWRITE_ENDPOINT", "");
    vi.stubEnv("VITE_APPWRITE_PROJECT_ID", "");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("marks document uploads as confidential", () => {
    expect(isConfidentialSubmission({ slug: "gst-registration", docKeys: ["gst_certificate"] })).toBe(true);
  });

  it("does not allow submission when Appwrite is not configured", () => {
    expect(confidentialSubmissionAllowed("nsdl-ekyc-pan", ["photo"], "member")).toBe(false);
  });

  it("allows confidential submission when Appwrite is configured", () => {
    vi.stubEnv("VITE_APPWRITE_ENDPOINT", "https://cloud.appwrite.io/v1");
    vi.stubEnv("VITE_APPWRITE_PROJECT_ID", "demo");
    vi.stubEnv("VITE_APPWRITE_STORAGE_BUCKET_ID", "bucket");
    vi.stubEnv("VITE_APPWRITE_DATABASE_ID", "db");
    vi.stubEnv("VITE_APPWRITE_SUBMISSIONS_COLLECTION_ID", "submissions");
    vi.stubEnv("VITE_APPWRITE_SUBMISSION_FUNCTION_ID", "fn");
    vi.stubEnv("VITE_HCAPTCHA_SITE_KEY", "10000000-ffff-ffff-ffff-000000000001");
    expect(confidentialSubmissionAllowed("nsdl-ekyc-pan", ["photo"], "member")).toBe(true);
  });

  it("allows non-confidential contact-style slugs", () => {
    expect(isConfidentialSubmission({ slug: "contact", docKeys: [], fieldDefs: [{ name: "message" }] })).toBe(
      false,
    );
  });
});