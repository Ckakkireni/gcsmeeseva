import base from "./playwright.config.js";

/**
 * Headed, one browser at a time — watch forms fill and submit.
 * Uses real documents + live FormSubmit (no route mock).
 *
 * Run one test:
 *   npm run test:e2e:live -- --grep "uti-pan-apply"
 */
process.env.GCS_E2E_LIVE = "1";

export default {
  ...base,
  workers: 1,
  fullyParallel: false,
  timeout: 180_000,
  use: {
    ...base.use,
    headless: false,
    launchOptions: {
      slowMo: 350,
    },
    actionTimeout: 30_000,
  },
};