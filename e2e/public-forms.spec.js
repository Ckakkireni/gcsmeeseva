import { test, expect } from "@playwright/test";
import { SERVICE_FORMS } from "../src/data/servicesCatalog.js";
import { PUBLIC_SERVICE_SLUGS } from "./helpers/menuSlugs.js";
import { CONFIDENTIAL_UNAVAILABLE_PATTERN, publicServiceSubmissionBlocked } from "./helpers/confidentialForms.js";
import { docsDirReady } from "./helpers/testDocuments.js";
import { maybeMockFormSubmit } from "./helpers/formSubmitGuard.js";
import { REAL } from "./helpers/realTestData.js";
import {
  expectSuccessPanel,
  fillAllVisibleControls,
  uploadAllFileInputs,
} from "./helpers/formHelpers.js";

const PUBLIC_DOC_SLOTS = ["pan_card", "aadhar_card", "photo", "passport"];

test.beforeEach(async ({ page }) => {
  test.skip(!docsDirReady(), `Set GCS_TEST_DOCS_DIR or add documents under the Aadhar_PAN Cards folder`);
  await maybeMockFormSubmit(page);
});

test.describe("Public service forms (/dashboard/services)", () => {
  for (const slug of PUBLIC_SERVICE_SLUGS) {
    test(slug, async ({ page }) => {
      test.setTimeout(60_000);
      await page.goto(`/dashboard/services/${slug}`);
      await expect(page.getByRole("heading", { level: 2 })).toBeVisible();

      const config = SERVICE_FORMS[slug];
      if (publicServiceSubmissionBlocked(slug, config)) {
        await expect(page.getByText(CONFIDENTIAL_UNAVAILABLE_PATTERN)).toBeVisible();
        await expect(page.getByRole("button", { name: /submit request/i })).toBeDisabled();
        return;
      }

      await fillAllVisibleControls(page);
      await uploadAllFileInputs(page, PUBLIC_DOC_SLOTS);

      await page.getByRole("button", { name: /submit request/i }).click();
      await expectSuccessPanel(page);
    });
  }
});

test("Contact page enquiry", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Name").fill(REAL.agentName);
  await page.getByLabel("Email").fill(REAL.email);
  await page.getByLabel("Mobile").fill(REAL.mobile);
  await page.getByLabel("Subject").fill("Live Playwright contact test");
  await page.getByLabel("Message").fill(REAL.remarks);
  await page.getByRole("button", { name: /send message/i }).click();
  await expect(page.getByRole("heading", { name: /^message sent$/i })).toBeVisible({
    timeout: 120_000,
  });
});