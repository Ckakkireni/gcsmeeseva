import { test, expect } from "@playwright/test";
import { maybeMockFormSubmit } from "./helpers/formSubmitGuard.js";

test.beforeEach(async ({ page }) => {
  await maybeMockFormSubmit(page);
});

test.describe("GCS smoke", () => {
  test("home loads with logo and service images", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: /Paperless PAN/i })).toBeVisible();
    const logo = page.locator('img[alt="GCS logo"]').first();
    await expect(logo).toBeVisible();
    expect(await logo.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);

    const thumbs = page.locator(".service-thumb");
    await expect(thumbs.first()).toBeVisible();
    const count = await thumbs.count();
    expect(count).toBeGreaterThanOrEqual(1);
    expect(await thumbs.first().evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  });

  test("dashboard menu navigates without full reload", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "All Services", level: 2 })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Service category" })).toBeHidden();

    const panLink = page.getByRole("navigation", { name: "Service menu" }).getByRole("link", {
      name: "Apply New PAN (NSDL PAAM)",
      exact: true,
    });
    await panLink.click();
    await expect(page).toHaveURL(/\/dashboard\/m\/paam-new-pan/);
    await expect(page.getByRole("heading", { name: "Apply New PAN (NSDL PAAM)", level: 2 })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Application steps" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Save & continue" })).toBeVisible();

    const trackLink = page.getByRole("navigation", { name: "Service menu" }).getByRole("link", {
      name: "Track PAN Card",
      exact: true,
    });
    await expect(trackLink).toHaveAttribute("href", /PanStatusTrack$/);
    await expect(trackLink).toHaveAttribute("target", "_blank");
    const [tracker] = await Promise.all([page.waitForEvent("popup"), trackLink.click()]);
    await expect(tracker).toHaveURL(/PanStatusTrack/);
  });

  test("deep link works after refresh", async ({ page }) => {
    await page.goto("/dashboard/m/gst-registration");
    await expect(page.getByRole("heading", { name: "GST Registration", level: 2 })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: "GST Registration", level: 2 })).toBeVisible();
  });
});