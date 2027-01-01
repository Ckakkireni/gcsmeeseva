import path from "node:path";
import { fileURLToPath } from "node:url";
import { listEnabledMenuItems } from "./listMenuItems.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(__dirname, "..", "fixtures");
const DUMMY_PDF = path.join(FIXTURES, "dummy.pdf");
const DUMMY_JPG = path.join(FIXTURES, "dummy-photo.jpg");
const WIZARD_SLUGS = new Set(["paam-new-pan", "paam-correction-pan"]);

async function fillSimpleForm(page) {
  const selects = page.locator("form select");
  const selectCount = await selects.count();
  for (let i = 0; i < selectCount; i++) {
    const select = selects.nth(i);
    const opts = select.locator("option");
    if ((await opts.count()) > 1) {
      const val = await opts.nth(1).getAttribute("value");
      if (val) await select.selectOption(val).catch(() => {});
    }
  }
  const inputs = page.locator(
    'form input:not([type="file"]):not([type="checkbox"]):not([type="hidden"]):not([readonly])',
  );
  for (let i = 0; i < (await inputs.count()); i++) {
    const input = inputs.nth(i);
    const type = (await input.getAttribute("type")) ?? "text";
    if (await input.isDisabled()) continue;
    const sample =
      type === "email" ? "e2e-test@example.com" : type === "tel" ? "9849233928" : type === "number" ? "100" : `E2E${i + 1}`;
    await input.fill(sample).catch(() => {});
  }
  const textareas = page.locator("form textarea");
  for (let i = 0; i < (await textareas.count()); i++) {
    await textareas.nth(i).fill("Playwright dummy submission — safe to ignore.").catch(() => {});
  }
  const files = page.locator('form input[type="file"]');
  for (let i = 0; i < (await files.count()); i++) {
    const file = files.nth(i);
    const id = (await file.getAttribute("id")) ?? "";
    const uploadPath = id.includes("photo") || id.includes("signature") ? DUMMY_JPG : DUMMY_PDF;
    await file.setInputFiles(uploadPath).catch(() => {});
  }
}

/** PAN-style services validate uploads before captcha. */
export async function expectMissingDocumentError(page) {
  return page.getByText(/^Upload:/i).isVisible({ timeout: 8_000 }).catch(() => false);
}

async function acceptConsents(page) {
  const boxes = page.locator(
    '.ekyc-consent input[type="checkbox"], .secure-submit-controls input[type="checkbox"]',
  );
  for (let i = 0; i < (await boxes.count()); i++) {
    const box = boxes.nth(i);
    if (!(await box.isChecked())) await box.check().catch(() => {});
  }
  const details = page.locator("details.lookup-more");
  if (await details.count()) await details.locator("summary").click().catch(() => {});
}

async function clickPrimaryAction(page) {
  const names =
    /submit|save & continue|save and continue|generate|find pan|lookup|print card|verify|send otp|request|track|recharge/i;
  const btn = page.getByRole("button", { name: names }).last();
  if ((await btn.isVisible().catch(() => false)) && (await btn.isEnabled())) await btn.click();
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {{ baseURL: string, groupId?: string }} opts
 */
async function openViaSidebar(page, baseURL, item) {
  await page.goto(`${baseURL}/dashboard`, { waitUntil: "domcontentloaded" });
  const nav = page.getByRole("navigation", { name: "Service menu" });
  const groupBtn = nav.getByRole("button", { name: item.groupLabel });
  if (await groupBtn.count()) {
    if ((await groupBtn.getAttribute("aria-expanded")) === "false") await groupBtn.click();
  }
  const link = nav.getByRole("link", { name: item.label, exact: true });
  await link.scrollIntoViewIfNeeded();
  await link.waitFor({ state: "visible", timeout: 20_000 });

  if (item.type === "external" && item.href) {
    const [popup] = await Promise.all([page.waitForEvent("popup"), link.click()]);
    await popup.waitForLoadState("domcontentloaded", { timeout: 30_000 }).catch(() => {});
    return { kind: "external", popup };
  }

  await link.click();
  await page.waitForURL(
    new RegExp(`/dashboard/m/${item.slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:[/?#]|$)`),
    { timeout: 25_000, waitUntil: "domcontentloaded" },
  );
  return { kind: "internal" };
}

export async function walkSidebarServices(page, { baseURL, groupId, directNav = false }) {
  await page.setViewportSize({ width: 1280, height: 900 });

  let items = listEnabledMenuItems();
  if (groupId) items = items.filter((i) => i.groupId === groupId);

  const results = [];

  for (const item of items) {
    const row = { group: item.groupLabel, label: item.label, slug: item.slug, type: item.type };
    try {
      if (item.type === "external" && item.href) {
        const opened = await openViaSidebar(page, baseURL, item);
        if (opened.kind === "external") {
          row.status = "external_opened";
          row.externalUrl = opened.popup.url();
          await opened.popup.close().catch(() => {});
          results.push(row);
          continue;
        }
      }

      if (directNav && item.type !== "external") {
        await page.goto(`${baseURL}/dashboard/m/${item.slug}`, { waitUntil: "domcontentloaded" });
      } else {
        await openViaSidebar(page, baseURL, item);
      }

      if (item.type === "info") {
        row.status = "info_page_ok";
        results.push(row);
        continue;
      }

      if (
        await page
          .getByText(/Secure document submission is temporarily unavailable/i)
          .isVisible()
          .catch(() => false)
      ) {
        row.status = "submission_blocked";
        results.push(row);
        continue;
      }

      if (WIZARD_SLUGS.has(item.slug)) {
        await fillSimpleForm(page);
        await acceptConsents(page);
        await clickPrimaryAction(page);
        row.status = "wizard_step_attempted";
        results.push(row);
        continue;
      }

      if (item.slug === "ap-rice-card" || item.slug === "tg-rice-card") {
        await fillSimpleForm(page);
        await acceptConsents(page);
        const otpBtn = page.getByRole("button", { name: /send otp/i });
        if (await otpBtn.isEnabled().catch(() => false)) await otpBtn.click();
        row.status = "otp_flow_started";
        results.push(row);
        continue;
      }

      await fillSimpleForm(page);
      await acceptConsents(page);
      await clickPrimaryAction(page);

      const secureOk = await page
        .getByRole("heading", { name: /application submitted successfully|secure submission received/i })
        .isVisible({ timeout: 60_000 })
        .catch(() => false);
      const plainOk = await page
        .getByRole("heading", { name: /submitted successfully|request submitted successfully/i })
        .isVisible({ timeout: 5_000 })
        .catch(() => false);

      if (secureOk) row.status = "submitted_secure";
      else if (plainOk) row.status = "submitted";
      else if (await page.getByText(/complete the security check/i).isVisible().catch(() => false)) {
        row.status = "captcha_required";
      } else row.status = "form_filled_no_success";
      results.push(row);
    } catch (err) {
      row.status = "error";
      row.error = err.message?.slice(0, 240);
      results.push(row);
    }
  }

  return results;
}