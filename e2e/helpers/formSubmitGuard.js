import { installFormSubmitMock } from "./mockFormSubmit.js";

/** Default E2E mocks FormSubmit (avoids rate limits). Live config sets GCS_E2E_LIVE=1. */
export async function maybeMockFormSubmit(page) {
  if (process.env.GCS_E2E_LIVE === "1") return;
  await installFormSubmitMock(page);
}