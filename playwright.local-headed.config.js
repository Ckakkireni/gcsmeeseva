import devConfig from "./playwright.dev.config.js";

/** Headed local E2E — Vite dev + hCaptcha bypass in `.env.local`. Dummy fixtures only. */
process.env.GCS_USE_DUMMY_DOCS = "1";

export default {
  ...devConfig,
  testMatch: ["**/local-end-user.spec.js"],
  timeout: 240_000,
  use: {
    ...devConfig.use,
    headless: false,
    launchOptions: {
      slowMo: 220,
    },
    video: "on",
  },
};