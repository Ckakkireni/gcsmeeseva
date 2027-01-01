import { MEMBER_FORMS } from "../../src/data/memberForms.js";
import { PAN_NEW_DOCUMENT_KEYS } from "../../src/data/panApplicationDocuments.js";
import {
  acceptEkycConsentIfPresent,
  expandLookupAgentSection,
  fillField,
  fillFields,
  uploadDocumentSlots,
} from "./formHelpers.js";
import { resolveDocPath, resolveGenericDummyPdf, resolveGenericDummyPhoto } from "./testDocuments.js";
import { expectMissingDocumentError } from "./sidebarServiceWalk.js";
import { isLocalCaptchaBypassActive } from "./captchaBypass.js";

const WIZARD_SLUGS = new Set(["paam-new-pan", "paam-correction-pan"]);
const RATION_SLUGS = new Set(["ap-rice-card", "tg-rice-card"]);

export { WIZARD_SLUGS, RATION_SLUGS };

export function expectedDocumentSlots(slug, config) {
  if (slug === "nsdl-ekyc-pan") return PAN_NEW_DOCUMENT_KEYS;
  return config?.documents ?? [];
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {{ slug: string, config: object }} param1
 */
export async function verifyDocumentInputsPresent(page, { slug, config }) {
  const slots = expectedDocumentSlots(slug, config);
  const findings = [];
  for (const key of slots) {
    const input = page.locator(`#doc-${key}`);
    const count = await input.count();
    findings.push({ slot: key, present: count === 1 });
    if (count === 0) {
      findings.push({ slot: key, issue: "missing_input" });
    }
  }
  const orphans = await page.locator('form input[type="file"]').evaluateAll((nodes) =>
    nodes.map((n) => n.id).filter(Boolean),
  );
  return { slots, findings, fileInputIds: orphans };
}

export async function uploadAllVisibleFileInputs(page) {
  const inputs = page.locator('form input[type="file"]');
  const count = await inputs.count();
  for (let i = 0; i < count; i++) {
    const input = inputs.nth(i);
    const id = (await input.getAttribute("id")) ?? "";
    const slot = id.startsWith("doc-") ? id.slice(4) : null;
    try {
      const path = slot ? resolveDocPath(slot) : resolveGenericDummyPdf();
      await input.setInputFiles(path);
    } catch {
      const fallback =
        id.includes("photo") || id.includes("signature") ? resolveGenericDummyPhoto() : resolveGenericDummyPdf();
      await input.setInputFiles(fallback);
    }
  }
}

export async function clickMemberSubmit(page) {
  const btn = page
    .locator(".dash-main form")
    .getByRole("button", {
      name: /submit|save & continue|save and continue|generate|find pan|lookup|print card|verify|send otp|request|recharge/i,
    })
    .last();
  if (!(await btn.isVisible().catch(() => false))) return;
  if (!(await btn.isEnabled().catch(() => false))) return;
  await btn.click();
}

export async function acceptAllConsents(page) {
  const boxes = page.locator(
    '.ekyc-consent input[type="checkbox"], .secure-submit-controls input[type="checkbox"], form .ekyc-consent input',
  );
  for (let i = 0; i < (await boxes.count()); i++) {
    const box = boxes.nth(i);
    if (!(await box.isChecked())) await box.check().catch(() => {});
  }
  await acceptEkycConsentIfPresent(page);
}

/**
 * Full per-service audit row for production.
 * @returns {Promise<Record<string, unknown>>}
 */
export async function auditMemberForm(page, slug, config) {
  const row = {
    slug,
    hasConfig: Boolean(config),
    docSlotsExpected: expectedDocumentSlots(slug, config).length,
  };

  if (!config) {
    row.status = "no_form_config";
    return row;
  }

  await page.goto(`/dashboard/m/${slug}`, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { level: 2 }).first().waitFor({ state: "visible", timeout: 20_000 });

  if (await page.getByText(/temporarily unavailable/i).isVisible().catch(() => false)) {
    row.status = "service_disabled_portal";
    return row;
  }
  if (await page.getByText(/Secure document submission is temporarily unavailable/i).isVisible().catch(() => false)) {
    row.status = "submission_blocked";
    return row;
  }

  const docAudit = await verifyDocumentInputsPresent(page, { slug, config });
  row.fileInputs = docAudit.fileInputIds;
  row.missingDocInputs = docAudit.findings.filter((f) => f.issue === "missing_input").map((f) => f.slot);

  if (WIZARD_SLUGS.has(slug)) {
    await fillFields(page, config.fields);
    await acceptAllConsents(page);
    await clickMemberSubmit(page);
    row.status = "wizard_step_attempted";
    return row;
  }

  if (RATION_SLUGS.has(slug)) {
    await fillFields(page, config.fields, {
      onlyNames:
        slug === "ap-rice-card"
          ? ["agentMobile", "mode", "rationNumber", "aadhaar"]
          : ["agentMobile", "riceCardNumber", "aadhaar"],
    });
    await acceptAllConsents(page);
    const otpBtn = page.getByRole("button", { name: /send otp/i });
    if (await otpBtn.isEnabled().catch(() => false)) await otpBtn.click();
    row.status = "otp_flow_started";
    return row;
  }

  const lookupSlugs = {
    "pan-find-aadhaar": ["aadhaar"],
    "pan-by-mobile": ["mobile"],
    "pan-detail": ["pan"],
    "find-address": ["mobile"],
    "mobile-data": ["mobile"],
  };
  if (lookupSlugs[slug]) {
    await acceptAllConsents(page);
    await fillFields(page, config.fields, { onlyNames: lookupSlugs[slug] });
    await expandLookupAgentSection(page);
    await fillField(page, config.fields.find((f) => f.name === "agentMobile"));
    const lookupSlots = expectedDocumentSlots(slug, config);
    if (lookupSlots.length > 0) {
      await clickMemberSubmit(page);
      row.docRequiredEnforced = await expectMissingDocumentError(page);
      if (!row.docRequiredEnforced) {
        row.status = "issue_doc_validation_not_shown";
        return row;
      }
      try {
        await uploadDocumentSlots(page, lookupSlots);
      } catch {
        await uploadAllVisibleFileInputs(page);
      }
    }
    await clickMemberSubmit(page);
    row.status = (await page.getByText(/complete the security check/i).isVisible().catch(() => false))
      ? "captcha_after_lookup_fill"
      : "lookup_submit_attempted";
    return row;
  }

  await acceptAllConsents(page);

  // Empty submit → required field error (privacy accepted; captcha checked on submit)
  await clickMemberSubmit(page);
  const emptyErr = await page.locator(".form-error").first().textContent().catch(() => "");
  row.emptySubmitError = emptyErr?.trim().slice(0, 120) ?? "";

  if (slug === "credit-report") {
    await fillFields(page, config.fields, {
      onlyNames: ["agentMobile", "mobile", "fullName", "idType", "idNumber", "gender"],
    });
  } else {
    await fillFields(page, config.fields);
  }

  const bypass = await isLocalCaptchaBypassActive(page);
  row.captchaBypass = bypass;
  const submitBtn = page.locator(".dash-main form button[type=submit]").last();
  if (
    !bypass &&
    (await submitBtn.count()) > 0 &&
    !(await submitBtn.isEnabled().catch(() => false))
  ) {
    row.status = "submit_disabled_until_captcha";
    row.note = "Submit disabled until hCaptcha (production behaviour)";
    return row;
  }

  const slots = expectedDocumentSlots(slug, config);

  if (slots.length > 0) {
    await clickMemberSubmit(page);
    const missingDoc = await expectMissingDocumentError(page);
    row.docRequiredEnforced = missingDoc;
    if (!missingDoc) {
      row.status = "issue_doc_validation_not_shown";
      return row;
    }
    try {
      await uploadDocumentSlots(page, slots);
    } catch {
      await uploadAllVisibleFileInputs(page);
    }
  }

  await clickMemberSubmit(page);

  if (
    await page
      .getByRole("heading", { name: /application submitted successfully|secure submission received/i })
      .isVisible()
      .catch(() => false)
  ) {
    row.status = "submitted_secure";
  } else if (await page.getByText(/complete the security check/i).isVisible().catch(() => false)) {
    row.status = "captcha_required";
  } else if (await page.getByText(/^Upload:/i).isVisible().catch(() => false)) {
    row.status = "missing_documents";
  } else if (emptyErr) {
    row.status = "filled_submit_pending_captcha_or_other";
  } else {
    row.status = "filled_submit_unknown";
  }

  return row;
}