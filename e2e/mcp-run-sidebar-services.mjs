async (page) => {
  const BASE = "http://127.0.0.1:5173";
  const FIXTURES = "c:/ChandraKakkireni/gcsmeeseva/e2e/fixtures";
  const DUMMY_PDF = `${FIXTURES}/dummy.pdf`;
  const DUMMY_JPG = `${FIXTURES}/dummy-photo.jpg`;
  const WIZARD_SLUGS = new Set(["paam-new-pan", "paam-correction-pan"]);

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });

  const menu = await page.evaluate(async () => {
    const res = await fetch("/src/data/memberMenu.json");
    return res.json();
  });

  const items = menu.groups
    .filter((g) => g.enabled !== false)
    .flatMap((g) =>
      g.items
        .filter((i) => i.enabled !== false)
        .map((i) => ({ ...i, groupLabel: g.label, groupId: g.id })),
    );

  const results = [];

  async function fillSimpleForm() {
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
        type === "email"
          ? "e2e-test@example.com"
          : type === "tel"
            ? "9849233928"
            : type === "number"
              ? "100"
              : `E2E${i + 1}`;
      await input.fill(sample).catch(() => {});
    }
    const textareas = page.locator("form textarea");
    for (let i = 0; i < (await textareas.count()); i++) {
      await textareas.nth(i).fill("Playwright MCP dummy submission.").catch(() => {});
    }
    const files = page.locator('form input[type="file"]');
    for (let i = 0; i < (await files.count()); i++) {
      const file = files.nth(i);
      const id = (await file.getAttribute("id")) ?? "";
      const path = id.includes("photo") || id.includes("signature") ? DUMMY_JPG : DUMMY_PDF;
      await file.setInputFiles(path).catch(() => {});
    }
  }

  async function acceptConsents() {
    const boxes = page.locator(
      '.ekyc-consent input[type="checkbox"], .secure-submit-controls input[type="checkbox"]',
    );
    for (let i = 0; i < (await boxes.count()); i++) {
      const box = boxes.nth(i);
      if (!(await box.isChecked())) await box.check().catch(() => {});
    }
    const details = page.locator("details.lookup-more");
    if (await details.count()) {
      await details.locator("summary").click().catch(() => {});
    }
  }

  async function clickPrimaryAction() {
    const names =
      /submit|save & continue|save and continue|generate|find pan|lookup|print card|verify|send otp|request|track|recharge/i;
    const btn = page.getByRole("button", { name: names }).last();
    if (await btn.isVisible().catch(() => false)) {
      if (await btn.isEnabled()) await btn.click();
    }
  }

  for (const item of items) {
    const row = { group: item.groupLabel, label: item.label, slug: item.slug, type: item.type };
    try {
      await page.goto(`${BASE}/dashboard`, { waitUntil: "domcontentloaded" });
      const nav = page.getByRole("navigation", { name: "Service menu" });
      const groupBtn = nav.getByRole("button", { name: item.groupLabel });
      if (await groupBtn.count()) {
        const expanded = await groupBtn.getAttribute("aria-expanded");
        if (expanded === "false") await groupBtn.click();
      }
      const link = nav.getByRole("link", { name: item.label, exact: true });
      await link.waitFor({ state: "visible", timeout: 10_000 });
      await link.click();
      await page.waitForURL(
        new RegExp(`/dashboard/m/${item.slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:[/?#]|$)`),
        { timeout: 20_000, waitUntil: "domcontentloaded" },
      );

      if (item.type === "info") {
        row.status = "info_page_ok";
        results.push(row);
        continue;
      }

      if (await page.getByText(/Secure document submission is temporarily unavailable/i).isVisible().catch(() => false)) {
        row.status = "submission_blocked";
        results.push(row);
        continue;
      }

      if (WIZARD_SLUGS.has(item.slug)) {
        await fillSimpleForm();
        await acceptConsents();
        await clickPrimaryAction();
        row.status = "wizard_step_attempted";
        results.push(row);
        continue;
      }

      if (item.slug === "ap-rice-card" || item.slug === "tg-rice-card") {
        await fillSimpleForm();
        await acceptConsents();
        const otpBtn = page.getByRole("button", { name: /send otp/i });
        if (await otpBtn.isEnabled().catch(() => false)) await otpBtn.click();
        row.status = "otp_flow_started";
        results.push(row);
        continue;
      }

      await fillSimpleForm();
      await acceptConsents();
      await clickPrimaryAction();

      const secureOk = await page
        .getByRole("heading", { name: /secure submission received/i })
        .isVisible({ timeout: 45_000 })
        .catch(() => false);
      const plainOk = await page
        .getByRole("heading", { name: /submitted successfully|request submitted successfully/i })
        .isVisible({ timeout: 5_000 })
        .catch(() => false);

      if (secureOk) row.status = "submitted_secure";
      else if (plainOk) row.status = "submitted";
      else if (await page.getByText(/complete the security check/i).isVisible().catch(() => false)) {
        row.status = "captcha_required";
      } else {
        row.status = "form_filled_no_success_toast";
      }
      results.push(row);
    } catch (err) {
      row.status = "error";
      row.error = err.message?.slice(0, 200);
      results.push(row);
    }
  }

  const summary = {
    total: results.length,
    submitted: results.filter((r) => r.status?.startsWith("submitted")).length,
    other: results.reduce((acc, r) => {
      acc[r.status] = (acc[r.status] ?? 0) + 1;
      return acc;
    }, {}),
    results,
  };
  return summary;
}