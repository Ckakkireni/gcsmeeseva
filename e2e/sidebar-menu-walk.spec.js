import { test, expect } from "@playwright/test";
import { maybeMockFormSubmit } from "./helpers/formSubmitGuard.js";
import { walkSidebarServices } from "./helpers/sidebarServiceWalk.js";

const MENU_GROUPS = [
  { id: "pan-services", label: "PAN Services" },
  { id: "tax-returns", label: "Tax Returns & Filings" },
  { id: "tax-registration", label: "Registration & Licenses" },
  { id: "pan-find", label: "PAN Find Services" },
  { id: "citizen-services", label: "Citizen & Printing Services" },
  { id: "document-services", label: "Document Services" },
  { id: "verification", label: "Verification Services" },
];

test.beforeEach(async ({ page }) => {
  await maybeMockFormSubmit(page);
});

test.describe.configure({ mode: "serial" });

for (const group of MENU_GROUPS) {
  test(`Sidebar walk — ${group.label}`, async ({ page }, testInfo) => {
    test.setTimeout(20 * 60_000);
    const baseURL = testInfo.project.use.baseURL ?? "http://localhost:5173";
    const results = await walkSidebarServices(page, { baseURL, groupId: group.id });

    await testInfo.attach(`${group.id}-results.json`, {
      body: JSON.stringify(results, null, 2),
      contentType: "application/json",
    });

    const errors = results.filter((r) => r.status === "error");
    expect(errors, `Navigation/errors: ${JSON.stringify(errors)}`).toEqual([]);

    const allowedFormStatuses = [
      "submitted_secure",
      "submitted",
      "wizard_step_attempted",
      "otp_flow_started",
      "submission_blocked",
      "form_filled_no_success",
      "captcha_required",
      "external_opened",
    ];
    for (const row of results.filter((r) => r.type === "form")) {
      expect(allowedFormStatuses, `${row.slug} → ${row.status}`).toContain(row.status);
    }
  });
}