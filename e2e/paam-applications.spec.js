import { test, expect } from "@playwright/test";
import { PAAM_NEW_PAN_STEPS } from "../src/data/paamNewPanSteps.js";
import { PAAM_CORRECTION_PAN_STEPS } from "../src/data/paamCorrectionPanSteps.js";
import { MEMBER_FORMS } from "../src/data/memberForms.js";
import { docsDirReady } from "./helpers/testDocuments.js";
import { maybeMockFormSubmit } from "./helpers/formSubmitGuard.js";
import { fillFields, uploadDocumentSlots } from "./helpers/formHelpers.js";
import { CONFIDENTIAL_UNAVAILABLE_PATTERN } from "./helpers/confidentialForms.js";

test.beforeEach(async ({ page }) => {
  test.skip(!docsDirReady(), `Set GCS_TEST_DOCS_DIR or add documents under the Aadhar_PAN Cards folder`);
  await maybeMockFormSubmit(page);
});

test.describe.configure({ mode: "serial" });

function fieldNamesForStep(step) {
  if (step.uploadLayout || step.review) return [];
  return step.sections?.flatMap((s) => s.fields ?? []) ?? [];
}

test("Apply New PAN (NSDL PAAM) — full wizard with documents", async ({ page }) => {
  test.setTimeout(120_000);
  const config = MEMBER_FORMS["paam-new-pan"];
  await page.goto("/dashboard/m/paam-new-pan");
  await expect(page.getByRole("heading", { name: "Apply New PAN (NSDL PAAM)", level: 2 })).toBeVisible();

  for (let i = 0; i < PAAM_NEW_PAN_STEPS.length - 1; i++) {
    const step = PAAM_NEW_PAN_STEPS[i];
    const names = fieldNamesForStep(step);
    if (names.length) {
      await fillFields(page, config.fields, { onlyNames: names });
    }
    if (step.uploadLayout) {
      await uploadDocumentSlots(page, ["photo", "signature", "aadhar_card", "pan_card"]);
    }
    await page.getByRole("button", { name: /save & continue/i }).click();
    if (step.uploadLayout) {
      await expect(page.getByRole("button", { name: /submit application/i })).toBeVisible({ timeout: 30_000 });
    }
  }

  await page.locator(".wizard-confirm input[type=checkbox]").check();
  const submitBtn = page.getByRole("button", { name: /submit application/i });
  await expect(submitBtn).toBeDisabled();
  await expect(page.getByText(CONFIDENTIAL_UNAVAILABLE_PATTERN)).toBeVisible();
});

test("PAN Correction (NSDL PAAM) — full wizard with documents", async ({ page }) => {
  test.setTimeout(120_000);
  const config = MEMBER_FORMS["paam-correction-pan"];
  await page.goto("/dashboard/m/paam-correction-pan");
  await expect(page.getByRole("heading", { name: /PAN Correction/i, level: 2 })).toBeVisible();

  for (let i = 0; i < PAAM_CORRECTION_PAN_STEPS.length - 1; i++) {
    const step = PAAM_CORRECTION_PAN_STEPS[i];
    const names = fieldNamesForStep(step);
    if (step.sections?.some((s) => s.custom === "correction-toggles")) {
      await page.locator(".correction-toggle").filter({ hasText: /^Name$/ }).locator('input[type="checkbox"]').check();
    }
    if (names.length) {
      await fillFields(page, config.fields, { onlyNames: names });
    }
    if (step.uploadLayout) {
      await uploadDocumentSlots(page, ["photo", "signature", "aadhar_card", "address_proof", "pan_card"]);
    }
    await page.getByRole("button", { name: /save & continue/i }).click();
    if (step.uploadLayout) {
      await expect(page.getByRole("button", { name: /submit application/i })).toBeVisible({ timeout: 30_000 });
    }
  }

  await page.locator(".wizard-confirm input[type=checkbox]").check();
  const submitBtn = page.getByRole("button", { name: /submit application/i });
  await expect(submitBtn).toBeDisabled();
  await expect(page.getByText(CONFIDENTIAL_UNAVAILABLE_PATTERN)).toBeVisible();
});