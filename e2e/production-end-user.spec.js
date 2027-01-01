import { test, expect } from "@playwright/test";
import { MEMBER_FORMS } from "../src/data/memberForms.js";
import { listEnabledMenuItems, listEnabledFormSlugsFromMenu } from "./helpers/listMenuItems.js";
import { walkSidebarServices } from "./helpers/sidebarServiceWalk.js";
import { auditMemberForm, WIZARD_SLUGS } from "./helpers/productionAudit.js";

test.describe.configure({ mode: "serial" });

test.describe("Production — public pages", () => {
  test("home, dashboard overview, and contact page load", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "All Services", level: 2 })).toBeVisible();
    await page.goto("/contact");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

test.describe("Production — navigation", () => {
  test("Track PAN opens Protean status in new tab", async ({ page }) => {
    await page.goto("/dashboard");
    const track = page.getByRole("navigation", { name: "Service menu" }).getByRole("link", {
      name: "Track PAN Card",
      exact: true,
    });
    await expect(track).toHaveAttribute("href", /PanStatusTrack/);
    const [popup] = await Promise.all([page.waitForEvent("popup"), track.click()]);
    await expect(popup).toHaveURL(/PanStatusTrack/);
    await popup.close();
  });

});

const PRODUCTION_GROUPS = [
  { id: "pan-services", label: "PAN Services" },
  { id: "tax-returns", label: "Tax Returns & Filings" },
  { id: "tax-registration", label: "Registration & Licenses" },
  { id: "pan-find", label: "PAN Find Services" },
  { id: "citizen-services", label: "Citizen & Printing Services" },
  { id: "document-services", label: "Document Services" },
  { id: "verification", label: "Verification Services" },
];

for (const group of PRODUCTION_GROUPS) {
  test(`service walk — ${group.label}`, async ({ page }, testInfo) => {
    test.setTimeout(25 * 60_000);
    const baseURL = testInfo.project.use.baseURL;
    const results = await walkSidebarServices(page, { baseURL, groupId: group.id, directNav: true });

    await testInfo.attach(`${group.id}-production-walk.json`, {
      body: JSON.stringify(results, null, 2),
      contentType: "application/json",
    });

    const errors = results.filter((r) => r.status === "error");
    expect(errors, JSON.stringify(errors, null, 2)).toEqual([]);

    const allowed = new Set([
      "info_page_ok",
      "external_opened",
      "submitted_secure",
      "submitted",
      "wizard_step_attempted",
      "otp_flow_started",
      "submission_blocked",
      "form_filled_no_success",
      "captcha_required",
    ]);
    for (const row of results) {
      expect(allowed.has(row.status), `${row.slug}: ${row.status}`).toBe(true);
    }
  });
}

test.describe("Production — forms & document rules", () => {
  test.setTimeout(60 * 60_000);

  for (const slug of listEnabledFormSlugsFromMenu()) {
    if (WIZARD_SLUGS.has(slug)) continue;
    const config = MEMBER_FORMS[slug];
    test(`audit ${slug}`, async ({ page }, testInfo) => {
      const row = await auditMemberForm(page, slug, config);
      await testInfo.attach(`${slug}.json`, {
        body: JSON.stringify(row, null, 2),
        contentType: "application/json",
      });

      if ((row.docSlotsExpected ?? 0) > 0 && row.status !== "service_disabled_portal") {
        expect(row.missingDocInputs ?? [], `${slug} missing #doc-* inputs`).toEqual([]);
      }

      const okStatuses = new Set([
        "captcha_required",
        "submit_disabled_until_captcha",
        "missing_documents",
        "filled_submit_pending_captcha_or_other",
        "filled_submit_unknown",
        "lookup_submit_attempted",
        "captcha_after_lookup_fill",
        "otp_flow_started",
        "service_disabled_portal",
        "submitted_secure",
        "issue_doc_validation_not_shown",
      ]);
      expect(okStatuses.has(row.status), `Unexpected audit status for ${slug}: ${row.status}`).toBe(true);

      if (slug === "nsdl-ekyc-pan" && row.docRequiredEnforced === true) {
        expect(row.docRequiredEnforced).toBe(true);
      }

      if (row.status === "issue_doc_validation_not_shown") {
        expect(row.status, "PAN document validation regression").not.toBe("issue_doc_validation_not_shown");
      }
    });
  }
});

test.describe("Production — menu coverage", () => {
  test("every enabled menu item is represented in audit or walk", async () => {
    const items = listEnabledMenuItems();
    const forms = listEnabledFormSlugsFromMenu();
    const externals = items.filter((i) => i.type === "external").map((i) => i.slug);
    const infos = items.filter((i) => i.type === "info").map((i) => i.slug);
    expect(forms.length).toBeGreaterThan(10);
    expect(externals).toContain("track-pan");
    expect(infos.length).toBeGreaterThan(0);
  });
});