import { defineConfig } from "@playwright/test";

/** Live Appwrite + localhost Vite dev (hCaptcha bypass). */
process.env.GCS_E2E_LIVE = "1";

export default defineConfig({
  testDir: "e2e",
  timeout: 180_000,
  retries: 0,
  workers: 1,
  fullyParallel: false,
  use: {
    baseURL: "http://localhost:5173",
    headless: true,
    trace: "on-first-retry",
    actionTimeout: 30_000,
  },
  webServer: {
    command: "npm run dev -- --host localhost --port 5173",
    url: "http://localhost:5173",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});