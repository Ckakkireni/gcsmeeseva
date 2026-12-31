import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isAppwriteConfigured } from "../../src/services/appwrite/config.js";

describe("Appwrite configuration", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_APPWRITE_ENDPOINT", "");
    vi.stubEnv("VITE_APPWRITE_PROJECT_ID", "");
    vi.stubEnv("VITE_APPWRITE_STORAGE_BUCKET_ID", "");
    vi.stubEnv("VITE_APPWRITE_DATABASE_ID", "");
    vi.stubEnv("VITE_APPWRITE_SUBMISSIONS_COLLECTION_ID", "");
    vi.stubEnv("VITE_APPWRITE_SUBMISSION_FUNCTION_ID", "");
    vi.stubEnv("VITE_HCAPTCHA_SITE_KEY", "");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("fails safe when required values are missing", () => {
    expect(isAppwriteConfigured()).toBe(false);
  });

  it("reports configured when all required public values are present", () => {
    vi.stubEnv("VITE_APPWRITE_ENDPOINT", "https://cloud.appwrite.io/v1");
    vi.stubEnv("VITE_APPWRITE_PROJECT_ID", "gcs");
    vi.stubEnv("VITE_APPWRITE_STORAGE_BUCKET_ID", "secure-submissions");
    vi.stubEnv("VITE_APPWRITE_DATABASE_ID", "gcs-meeseva");
    vi.stubEnv("VITE_APPWRITE_SUBMISSIONS_COLLECTION_ID", "submissions");
    vi.stubEnv("VITE_APPWRITE_SUBMISSION_FUNCTION_ID", "secure-submission-api");
    vi.stubEnv("VITE_HCAPTCHA_SITE_KEY", "10000000-ffff-ffff-ffff-000000000001");
    expect(isAppwriteConfigured()).toBe(true);
  });
});