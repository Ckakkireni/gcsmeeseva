import { defineConfig } from "@playwright/test";

/** Manual E2E only — run with: npm run test:e2e (not part of build). Mocks FormSubmit unless GCS_E2E_LIVE=1. */
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4173",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});