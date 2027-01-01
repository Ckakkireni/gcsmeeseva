/** @param {import('@playwright/test').Page} page */
export async function isLocalCaptchaBypassActive(page) {
  return page
    .getByText(/hCaptcha skipped on localhost|security check was skipped for local testing/i)
    .isVisible()
    .catch(() => false);
}

/** @param {import('@playwright/test').Page} page */
export async function expectLocalCaptchaBypassOrSkip(test, page) {
  const active = await isLocalCaptchaBypassActive(page);
  if (!active) {
    test.skip(
      true,
      "Set VITE_HCAPTCHA_BYPASS_LOCALHOST=true in .env.local and restart dev server for local E2E",
    );
  }
}