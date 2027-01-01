import base from "./playwright.live.config.js";

process.env.GCS_E2E_LIVE = "1";
process.env.GCS_USE_DUMMY_DOCS = "1";

/** Headed E2E against production — no local server. User watches Chrome. */
export default {
  ...base,
  testDir: "e2e",
  testMatch: /production-.*\.spec\.js/,
  webServer: undefined,
  timeout: 240_000,
  use: {
    ...base.use,
    baseURL: process.env.GCS_E2E_BASE_URL ?? "https://gcsmeeseva.vercel.app",
    headless: false,
    launchOptions: {
      slowMo: 200,
    },
    video: "on",
  },
};