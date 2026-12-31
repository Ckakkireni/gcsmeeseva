import base from "./playwright.config.js";

/** E2E against deployed site — mocks FormSubmit (default npm test:e2e behavior). */
export default {
  ...base,
  use: {
    ...base.use,
    baseURL: process.env.GCS_E2E_BASE_URL ?? "https://gcsmeeseva.vercel.app",
  },
  webServer: undefined,
};