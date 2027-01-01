import path from "node:path";
import { test, expect } from "@playwright/test";
import { MEMBER_FORMS } from "../src/data/memberForms.js";
import { PAN_NEW_DOCUMENT_KEYS } from "../src/data/panApplicationDocuments.js";
import { listEnabledFormSlugsFromMenu } from "./helpers/listMenuItems.js";
import { walkSidebarServices } from "./helpers/sidebarServiceWalk.js";
import {
  auditMemberForm,
  WIZARD_SLUGS,
  clickMemberSubmit,
  acceptAllConsents,
  verifyDocumentInputsPresent,
} from "./helpers/productionAudit.js";
import { documentPolicyFor } from "./helpers/serviceDocumentPolicy.js";
import {
  fillFields,
  uploadDocumentSlots,
  acceptEkycConsentIfPresent,
} from "./helpers/formHelpers.js";
import { expectLocalCaptchaBypassOrSkip } from "./helpers/captchaBypass.js";
import { E2E_FIXTURES_DIR } from "./helpers/testDocuments.js";

test.describe.configure({ mode: "serial" });

const MENU_GROUPS = [
  { id: "pan-services", label: "PAN Services" },
  { id: "tax-returns", label: "Tax Returns & Filings" },
  { id: "tax-registration", label: "Registration & Licenses" },
  { id: "pan-find", label: "PAN Find Services" },
  { id: "citizen-services", label: "Citizen & Printing Services" },
  { id: "document-services", label: "Document Services" },
  { id: "verification", label: "Verification Services" },
];

test.describe("Local — public & navigation", () => {
  test("home, dashboard, contact load", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "All Services", level: 2 })).toBeVisible();
    await page.goto("/contact");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("Track PAN external link (positive)", async ({ page }) => {
    await page.goto("/dashboard");
    const link = page.getByRole("navigation", { name: "Service menu" }).getByRole("link", {
      name: "Track PAN Card",
      exact: true,
    });
    const [popup] = await Promise.all([page.waitForEvent("popup"), link.click()]);
    await expect(popup).toHaveURL(/PanStatusTrack/);
    await popup.close();
  });
});

test.describe("Local — NSDL e-KYC PAN (negative / edge / positive)", () => {
  const slug = "nsdl-ekyc-pan";
  const config = MEMBER_FORMS[slug];

  test.beforeEach(async ({ page }) => {
    await page.goto(`/dashboard/m/${slug}`);
    await expect(page.getByRole("heading", { level: 2, name: /NSDL e-KYC PAN/i })).toBeVisible();
    await expectLocalCaptchaBypassOrSkip(test, page);
  });

  test("negative: submit disabled without privacy acceptance", async ({ page }) => {
    const submit = page.getByRole("button", { name: /submit application/i });
    await expect(submit).toBeDisabled();
  });

  test("negative: empty fields after privacy shows required error", async ({ page }) => {
    await acceptAllConsents(page);
    await acceptEkycConsentIfPresent(page);
    await clickMemberSubmit(page);
    await expect(page.locator(".form-error")).toContainText(/Fill in:/i);
  });

  test("negative: filled fields but missing PAN documents", async ({ page }) => {
    await fillFields(page, config.fields);
    await acceptAllConsents(page);
    await acceptEkycConsentIfPresent(page);
    await clickMemberSubmit(page);
    await expect(page.locator(".form-error")).toContainText(/^Upload:/i);
  });

  test("edge: every expected document input is present", async ({ page }) => {
    const audit = await verifyDocumentInputsPresent(page, { slug, config });
    const missing = audit.findings.filter((f) => f.issue === "missing_input").map((f) => f.slot);
    expect(missing).toEqual([]);
    expect(audit.slots).toEqual(PAN_NEW_DOCUMENT_KEYS);
  });

  test("positive: dummy uploads + submit reaches secure success or Appwrite error", async ({ page }) => {
    test.setTimeout(180_000);
    await fillFields(page, config.fields);
    await acceptAllConsents(page);
    await acceptEkycConsentIfPresent(page);
    await uploadDocumentSlots(page, PAN_NEW_DOCUMENT_KEYS);
    await clickMemberSubmit(page);

    await expect(page.getByText(/Application submitted successfully/i)).toBeVisible({ timeout: 120_000 });
    await expect(page.locator("code.submission-receipt__ref")).toBeVisible();
  });
});

test.describe("Local — invalid file type (edge)", () => {
  test("rejects non-document file on upload slot", async ({ page }) => {
    await page.goto("/dashboard/m/gst-registration");
    await expectLocalCaptchaBypassOrSkip(test, page);
    const bad = path.join(E2E_FIXTURES_DIR, "dummy-reject.txt");
    const input = page.locator("#doc-aadhar_card").first();
    if ((await input.count()) === 0) {
      test.skip(true, "No aadhar_card slot on gst-registration");
      return;
    }
    await input.setInputFiles(bad);
    await expect(page.getByText(/PDF, Word or image only/i)).toBeVisible({ timeout: 8_000 });
  });
});

for (const group of MENU_GROUPS) {
  test.describe(`Local — service walk ${group.label}`, () => {
    test(`fills forms with dummy data — ${group.label}`, async ({ page }, testInfo) => {
      test.setTimeout(25 * 60_000);
      const baseURL = testInfo.project.use.baseURL;
      const results = await walkSidebarServices(page, { baseURL, groupId: group.id, directNav: true });

      await testInfo.attach(`${group.id}-local-walk.json`, {
        body: JSON.stringify(results, null, 2),
        contentType: "application/json",
      });

      const errors = results.filter((r) => r.status === "error");
      expect(errors, JSON.stringify(errors, null, 2)).toEqual([]);
    });
  });
}

test.describe("Local — per-service document policy audit", () => {
  test.setTimeout(60 * 60_000);

  for (const slug of listEnabledFormSlugsFromMenu()) {
    if (WIZARD_SLUGS.has(slug)) continue;
    const config = MEMBER_FORMS[slug];
    if (!config) continue;

    const policy = documentPolicyFor(slug, config);

    test(`audit ${slug} (${policy.enforcement}, ${policy.slots.length} slots)`, async ({ page }, testInfo) => {
      const row = await auditMemberForm(page, slug, config);
      await testInfo.attach(`${slug}-audit.json`, { body: JSON.stringify(row, null, 2), contentType: "application/json" });

      if (row.status === "submission_blocked") {
        return;
      }

      if (policy.slots.length > 0) {
        expect(row.missingDocInputs ?? [], `${slug} missing upload inputs`).toEqual([]);
      }

      if (policy.slots.length > 0) {
        expect(row.docRequiredEnforced, `${slug} must enforce required uploads`).toBe(true);
      }

      if (row.emptySubmitError) {
        expect(row.emptySubmitError).toMatch(/Fill in:|accept|Upload:|security check/i);
      }

      const unacceptable = new Set(["issue_doc_validation_not_shown", "no_form_config", "error"]);
      expect(unacceptable.has(row.status), `Bad status: ${row.status}`).toBe(false);
    });
  }
});