import { test, expect } from "@playwright/test";
import { REAL } from "./helpers/realTestData.js";
import {
  acceptSecureSubmissionControls,
  expectContactSuccessPanel,
  expectSecureSuccessPanel,
  fillAllVisibleControls,
  skipIfHcaptchaRequired,
} from "./helpers/formHelpers.js";

test.describe("Secure submission without file uploads", () => {
  test("Contact page enquiry", async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto("/contact");
    await page.getByLabel("Name").fill(REAL.agentName);
    await page.getByLabel("Email").fill(REAL.email);
    await page.getByLabel("Mobile").fill(REAL.mobile);
    await page.getByLabel("Subject").fill("Playwright contact — no attachments");
    await page.getByLabel("Message").fill(REAL.remarks);
    await acceptSecureSubmissionControls(page);
    await skipIfHcaptchaRequired(page);
    await page.getByRole("button", { name: /send message/i }).click();
    await expectContactSuccessPanel(page);
  });

  test("Public service — mobile-dth-recharge (no document slots)", async ({ page }) => {
    test.setTimeout(180_000);
    const slug = "mobile-dth-recharge";
    await page.goto(`/dashboard/services/${slug}`);
    await expect(page.getByRole("heading", { level: 2 })).toBeVisible();
    await expect(page.locator('form input[type="file"]')).toHaveCount(0);

    await fillAllVisibleControls(page);
    await acceptSecureSubmissionControls(page);
    await skipIfHcaptchaRequired(page);
    await page.getByRole("button", { name: /submit request/i }).click();
    await expectSecureSuccessPanel(page);
  });
});