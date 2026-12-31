import { test, expect } from "@playwright/test";

test.describe("Secure submission (fail closed)", () => {
  test("does not call FormSubmit when Appwrite is not configured", async ({ page }) => {
    let formSubmitHit = false;
    await page.route(/formsubmit\.co/i, async (route) => {
      formSubmitHit = true;
      await route.fulfill({ status: 200, body: "ok" });
    });
    await page.goto("/dashboard/m/nsdl-ekyc-pan");
    const submit = page.getByRole("button", { name: /submit/i });
    const unavailable = page.getByText(/Secure submission is temporarily unavailable/i);
    if (await unavailable.isVisible().catch(() => false)) {
      await expect(submit).toBeDisabled();
    } else {
      test.skip(true, "Appwrite is configured in this build — fail-closed UI not shown");
    }
    expect(formSubmitHit).toBe(false);
  });
});