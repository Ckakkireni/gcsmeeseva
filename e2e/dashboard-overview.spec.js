import { test, expect } from "@playwright/test";
import { maybeMockFormSubmit } from "./helpers/formSubmitGuard.js";
test.beforeEach(async ({ page }) => {
  await maybeMockFormSubmit(page);
});

test.describe("Dashboard services overview", () => {
  test("desktop tabs switch category", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "All Services", level: 2 })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Service category" })).toBeHidden();

    const panTab = page.getByRole("tab", { name: "PAN Services" });
    await expect(panTab).toBeVisible();
    await panTab.click();
    await expect(page.getByRole("heading", { name: "PAN Services", level: 2 })).toBeVisible();
    const panel = page.getByRole("tabpanel", { name: "PAN Services" });
    await expect(panel.getByRole("link", { name: "Apply New PAN (NSDL PAAM)" })).toBeVisible();
    await expect(panel.getByRole("link", { name: "Mobile Recharge" })).toHaveCount(0);
  });

  test("mobile category select switches tiles", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/dashboard");
    await expect(page.getByRole("combobox", { name: "Service category" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "PAN Services" })).toBeHidden();

    const select = page.getByRole("combobox", { name: "Service category" });
    await select.selectOption({ label: "Verification Services" });
    await expect(page.getByRole("heading", { name: "Verification Services", level: 2 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Credit Report Lookup" })).toBeVisible();

    await select.selectOption({ label: "All Services" });
    await expect(page.getByRole("heading", { name: "All Services", level: 2 })).toBeVisible();
    await expect(page.locator(".service-tile-card").first()).toBeVisible();
  });

  test("hidden menu groups are not on overview", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("tab", { name: "Recharge & Bills" })).toHaveCount(0);
    await expect(page.getByRole("tab", { name: "Document Utilities" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Mobile Recharge" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Image Resizer" })).toHaveCount(0);
  });
});