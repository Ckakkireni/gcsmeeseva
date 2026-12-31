import { test, expect } from "@playwright/test";
import { PAN_NEW_DOCUMENT_KEYS } from "../src/data/panApplicationDocuments.js";
import { docsDirReady, resolveDocPath } from "./helpers/testDocuments.js";
import { acceptSecureSubmissionControls, expectSecureSuccessPanel } from "./helpers/formHelpers.js";

test("NSDL Paperless PAN — New PAN with dummy data (live Appwrite)", async ({ page }) => {
  test.skip(!docsDirReady(), "Test document folder not available");
  test.setTimeout(240_000);

  await page.goto("/dashboard/services/nsdl-paperless-pan");
  await expect(page.getByRole("heading", { level: 2, name: /NSDL Paperless PAN/i })).toBeVisible();

  await page.getByLabel(/Application Type/i).selectOption({ label: "New PAN" });
  await page.getByLabel(/Applicant Full Name/i).fill("Playwright Dummy Applicant");
  await page.getByLabel(/Aadhaar/i).fill("123456789012");
  await page.getByLabel(/Mobile/i).fill("9876543210");
  await page.getByLabel(/Email/i).fill("playwright-dummy@test.gcsmeeseva.local");
  await page.getByLabel(/e-KYC Mode/i).selectOption({ label: "OTP" });
  await page.getByLabel(/Remarks/i).fill("Playwright dummy new PAN — safe to delete");

  for (const key of PAN_NEW_DOCUMENT_KEYS) {
    await page.locator(`#doc-${key}`).setInputFiles(resolveDocPath(key));
  }

  await acceptSecureSubmissionControls(page);
  await page.getByRole("button", { name: /submit request/i }).click();
  await expectSecureSuccessPanel(page);
});