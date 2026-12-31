import { test, expect } from "@playwright/test";
import { MEMBER_FORMS } from "../src/data/memberForms.js";
import { listEnabledFormSlugs } from "./helpers/menuSlugs.js";
import { docsDirReady } from "./helpers/testDocuments.js";
import { maybeMockFormSubmit } from "./helpers/formSubmitGuard.js";
import {
  acceptEkycConsentIfPresent,
  expandLookupAgentSection,
  expectSuccessPanel,
  fillField,
  fillFields,
  uploadDocumentSlots,
} from "./helpers/formHelpers.js";
import { CONFIDENTIAL_UNAVAILABLE_PATTERN, memberDashboardSubmissionBlocked } from "./helpers/confidentialForms.js";

const WIZARD_SLUGS = new Set(["paam-new-pan", "paam-correction-pan"]);
const RATION_SLUGS = new Set(["ap-rice-card", "tg-rice-card"]);

const ALL_SLUGS = listEnabledFormSlugs().filter((slug) => MEMBER_FORMS[slug] && !WIZARD_SLUGS.has(slug));

test.beforeEach(async ({ page }) => {
  test.skip(!docsDirReady(), `Set GCS_TEST_DOCS_DIR or add documents under the Aadhar_PAN Cards folder`);
  await maybeMockFormSubmit(page);
});

test.describe("Member dashboard forms — data entry", () => {
  test.describe.configure({ mode: "serial" });

  for (const slug of ALL_SLUGS) {
    const config = MEMBER_FORMS[slug];
    if (!config) continue;

    const hasDocs = (config.documents ?? []).length > 0;
    const title = hasDocs ? `${slug} (with uploads)` : slug;

    test(title, async ({ page }) => {
      test.setTimeout(90_000);
      await page.goto(`/dashboard/m/${slug}`);
      await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();

      if (memberDashboardSubmissionBlocked(slug, config)) {
        await expect(page.getByText(CONFIDENTIAL_UNAVAILABLE_PATTERN)).toBeVisible();
        const primary = page.locator(".dash-main form button[type=submit], .dash-main form .btn-gold").first();
        if ((await primary.count()) > 0) {
          await expect(primary).toBeDisabled();
        }
        return;
      }

      if (RATION_SLUGS.has(slug)) {
        await fillFields(page, config.fields, {
          onlyNames: slug === "ap-rice-card"
            ? ["agentMobile", "mode", "rationNumber", "aadhaar"]
            : ["agentMobile", "riceCardNumber", "aadhaar"],
        });
        await page.getByRole("button", { name: /send otp/i }).click();
        await expect(page.getByText(/verify/i).first()).toBeVisible({ timeout: 15_000 });
        return;
      }

      if (slug === "epan-copy") {
        await fillFields(page, config.fields, {
          onlyNames: ["agentMobile", "pan", "name", "fatherName", "dob", "gender"],
        });
        await uploadDocumentSlots(page, config.documents);
        await page.getByRole("button", { name: /print card/i }).click();
        await expectSuccessPanel(page);
        return;
      }

      if (slug === "pan-find-aadhaar" || slug === "pan-by-mobile" || slug === "pan-detail" || slug === "find-address" || slug === "mobile-data") {
        const focus = {
          "pan-find-aadhaar": ["aadhaar"],
          "pan-by-mobile": ["mobile"],
          "pan-detail": ["pan"],
          "find-address": ["mobile"],
          "mobile-data": ["mobile"],
        }[slug];
        await fillFields(page, config.fields, { onlyNames: focus });
        await expandLookupAgentSection(page);
        await fillField(page, config.fields.find((f) => f.name === "agentMobile"));
        await page.getByRole("button", { name: /find pan|lookup|find address|request mobile/i }).click();
        await expectSuccessPanel(page);
        return;
      }

      if (slug === "dl-request") {
        await page.locator(".service-tab", { hasText: /DL manual/i }).click();
        await fillFields(page, config.fields, {
          onlyNames: ["agentMobile", "dlNumber", "dob", "state", "remarks"],
        });
        await page.locator(".dash-main form button[type=submit]").click();
        await expectSuccessPanel(page);
        return;
      }

      await fillFields(page, config.fields);
      await acceptEkycConsentIfPresent(page);

      if (hasDocs) {
        await uploadDocumentSlots(page, config.documents);
      }

      await page.locator(".dash-main form button[type=submit]").click();
      await expectSuccessPanel(page);
    });
  }
});