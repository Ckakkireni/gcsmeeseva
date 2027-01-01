import { expect, test } from "@playwright/test";
import { resolveDocPath } from "./testDocuments.js";
import { REAL } from "./realTestData.js";

/** Fallbacks when REAL has no entry. */
const SAMPLES = {
  agentMobile: "9849233928",
  agentName: "E2E Test User",
  memberMobile: "9849233928",
  customerMobile: "9876543210",
  mobile: "9876543210",
  email: "e2e-test@example.com",
  fullName: "E2E Test Applicant",
  name: "E2E Test Applicant",
  nameOnCard: "E2E APPLICANT",
  firstName: "E2E",
  middleName: "Test",
  lastName: "Applicant",
  surname: "Applicant",
  fatherLast: "KUMAR",
  motherLast: "DEVI",
  aadhaar: "123456789012",
  existingPan: "ABCDE1234F",
  pan: "ABCDE1234F",
  dob: "01/01/1990",
  ackNumber: "E2E-ACK-12345",
  gstin: "29ABCDE1234F1Z5",
  rcNumber: "TS09AB1234",
  dlNumber: "TS01234567890123",
  epicNumber: "ABC1234567",
  rationNumber: "1234567890",
  riceCardNumber: "1234567890",
  pincode: "500016",
  pin: "500016",
  pinCode: "500016",
  state: "Telangana",
  country: "India",
  city: "Hyderabad",
  district: "Hyderabad",
  address: "1 Test Street, Ameerpet",
  addressLine1: "1-2-3",
  addressLine2: "Test Building",
  addressLine3: "Main Road",
  addressLine4: "Ameerpet",
  building: "Shop 1",
  street: "Test Street",
  businessDescription: "General services shop",
  legalName: "E2E Test Business",
  tradeName: "E2E Shop",
  signatoryName: "E2E Signatory",
  signatoryPan: "ABCDE1234F",
  signatoryAadhaar: "123456789012",
  nameOnAadhaar: "E2E TEST APPLICANT",
  fatherName: "E2E Father",
  proofDob: "Driving License",
  pdfPassword: "test1234",
  amount: "199",
  customerId: "1234567890",
  transactionId: "E2E-UTR-0001",
  amountPaid: "0",
  shopName: "E2E Test Shop",
  memberId: "E2E-MEM-1",
  description: "E2E automated test message",
  changeFields: "Name",
  otp: "123456",
  bureau: "CIBIL",
  passportNumber: "Z1234567",
  targetFormat: "PDF",
  resizeType: "Photo (PAN/passport)",
  preset: "Standard Photo 300×390",
  personCount: "1",
  issueType: "Technical",
  remarks: "Playwright E2E — safe to ignore",
};

const SELECT_FIRST = new Set([
  "appMode",
  "appType",
  "panCardType",
  "title",
  "gender",
  "parentSingle",
  "parentOnCard",
  "constitution",
  "possession",
  "operator",
  "pdfFormat",
  "language",
  "mode",
  "printFormat",
  "designMode",
  "outputType",
  "serviceType",
  "applicationType",
  "ekycMode",
  "verificationType",
  "documentType",
  "purpose",
  "userType",
  "paymentMode",
  "packageInterest",
  "proofDob",
]);

export function sampleForField(field) {
  if (!field) return "E2E";
  if (REAL[field.name] !== undefined) return REAL[field.name];
  if (SAMPLES[field.name] !== undefined) return SAMPLES[field.name];
  if (field.type === "email") return SAMPLES.email;
  if (field.type === "tel") return SAMPLES.mobile;
  if (field.type === "select" && field.options?.length) {
    return field.options[0];
  }
  if (field.type === "textarea") return SAMPLES.remarks;
  return "E2E Test";
}

function fieldControl(page, field) {
  const labelText = field.label.replace(/\s*\*$/, "").trim();
  const escaped = labelText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const box = page.locator("label.field").filter({
    has: page.locator("span").first().filter({ hasText: new RegExp(`^${escaped}`) }),
  });
  return box.locator("input, select, textarea").first();
}

/** Tab UI replaces a select for some services (e.g. dl-request `mode`). */
async function fillTabModeField(page, field) {
  const tablist = page.getByRole("tablist");
  if ((await tablist.count()) === 0) return false;
  const value = String(sampleForField(field)).toLowerCase();
  const tabs = page.getByRole("tab");
  const count = await tabs.count();
  for (let i = 0; i < count; i += 1) {
    const tab = tabs.nth(i);
    const label = ((await tab.textContent()) ?? "").trim().toLowerCase();
    const token = value.split(/\s+/).filter(Boolean)[0] ?? value;
    if (label.includes(token)) {
      await tab.click();
      return true;
    }
  }
  await tabs.first().click();
  return true;
}

/** Fill a labelled field (FormField wraps control in <label>). */
export async function fillField(page, field) {
  if (field.readOnly) return;
  if (field.name === "mode" && (await fillTabModeField(page, field))) return;
  const labelText = field.label.replace(/\s*\*$/, "").trim();
  const escaped = labelText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const box = page.locator("label.field").filter({
    has: page.locator("span").first().filter({ hasText: new RegExp(`^${escaped}`) }),
  });
  if ((await box.count()) === 0 && !field.required) return;
  const control = box.locator("input, select, textarea").first();
  if ((await control.count()) === 0 && !field.required) return;
  await expect(control).toBeVisible({ timeout: 10_000 });
  const tag = await control.evaluate((el) => el.tagName.toLowerCase());
  if (tag === "select" || field.type === "select" || SELECT_FIRST.has(field.name)) {
    const value = sampleForField(field);
    await control.selectOption({ label: value }).catch(async () => {
      await control.selectOption(value);
    });
    return;
  }
  await control.fill(String(sampleForField(field)));
}

export async function fillFields(page, fields, { onlyNames } = {}) {
  const list = onlyNames ? fields.filter((f) => onlyNames.includes(f.name)) : fields;
  for (const field of list) {
    await fillField(page, field);
  }
}

export async function uploadDocumentSlots(page, slots) {
  for (const slot of slots) {
    const filePath = resolveDocPath(slot);
    const input = page.locator(`#doc-${slot}`);
    await expect(input).toHaveCount(1);
    await input.setInputFiles(filePath);
  }
}

export async function acceptEkycConsentIfPresent(page) {
  const consent = page.locator(".ekyc-consent input[type=checkbox]");
  const count = await consent.count();
  for (let i = 0; i < count; i++) {
    const box = consent.nth(i);
    if (!(await box.isChecked())) await box.check();
  }
}

export async function submitPrimaryAction(page) {
  const submit = page
    .getByRole("button", { name: /submit|generate|find pan|lookup|print card|verify|send otp|recharge|request/i })
    .filter({ hasNot: page.locator("[disabled]") })
    .last();
  await submit.click();
}

export async function expectSuccessPanel(page) {
  await expect(page.getByRole("heading", { name: /submitted successfully/i })).toBeVisible({
    timeout: 45_000,
  });
}

/** Preview/production builds require a real hCaptcha solve unless dev bypass is active. */
export async function skipIfHcaptchaRequired(page) {
  const bypassHint = page.getByText(/hCaptcha skipped on localhost|security check was skipped for local testing/i);
  if (await bypassHint.isVisible().catch(() => false)) return;

  const wrap = page.locator(".hcaptcha-wrap");
  if ((await wrap.count()) === 0) return;

  const iframe = page.locator(".hcaptcha-wrap iframe");
  await iframe.waitFor({ state: "attached", timeout: 12_000 }).catch(() => {});

  const needsSolve =
    (await iframe.count()) > 0 ||
    (await page.getByText(/complete the security check/i).isVisible().catch(() => false));

  if (needsSolve) {
    test.skip(true, "hCaptcha must be solved (use npm run test:e2e:dev with VITE_HCAPTCHA_BYPASS_LOCALHOST=true)");
  }
}

/** Privacy + captcha (localhost dev bypass sets token automatically). */
export async function acceptSecureSubmissionControls(page) {
  const privacy = page.locator(".secure-submit-controls .ekyc-consent input[type=checkbox]");
  await expect(privacy).toBeVisible({ timeout: 10_000 });
  await privacy.check();
}

export async function expectSecureSuccessPanel(page) {
  await expect(page.getByText(/Application submitted successfully|secure submission received/i)).toBeVisible({
    timeout: 120_000,
  });
  await expect(page.locator("code.submission-receipt__ref")).toBeVisible();
}

export async function expectContactSuccessPanel(page) {
  await expect(page.getByRole("heading", { name: /^message sent$/i })).toBeVisible({
    timeout: 120_000,
  });
  await expect(page.getByText(/Reference:/i)).toBeVisible();
}

export async function expandLookupAgentSection(page) {
  const details = page.locator("details.lookup-more");
  if (await details.count()) {
    await details.locator("summary").click();
  }
}

/** Fill every visible control in a simple form card (public service pages). */
export async function fillAllVisibleControls(page) {
  const selects = page.locator("form select");
  for (let i = 0; i < (await selects.count()); i++) {
    const select = selects.nth(i);
    const options = select.locator("option");
    const count = await options.count();
    if (count > 1) {
      const value = await options.nth(1).getAttribute("value");
      if (value) await select.selectOption(value);
    }
  }
  const inputs = page.locator('form input:not([type="file"]):not([type="checkbox"]):not([type="hidden"])');
  for (let i = 0; i < (await inputs.count()); i++) {
    const input = inputs.nth(i);
    const type = (await input.getAttribute("type")) ?? "text";
    const sample =
      type === "email" ? "e2e-test@example.com" : type === "tel" ? "9849233928" : `E2E ${i + 1}`;
    await input.fill(sample);
  }
  const textareas = page.locator("form textarea");
  for (let i = 0; i < (await textareas.count()); i++) {
    await textareas.nth(i).fill("Playwright E2E — safe to ignore.");
  }
}

export async function uploadAllFileInputs(page, slots) {
  const inputs = page.locator('form input[type="file"]');
  const count = await inputs.count();
  for (let i = 0; i < count; i++) {
    const id = await inputs.nth(i).getAttribute("id");
    const slot = slots?.find((s) => id === `doc-${s}`) ?? slots?.[i % (slots?.length || 1)];
    if (slot) await inputs.nth(i).setInputFiles(resolveDocPath(slot));
  }
}