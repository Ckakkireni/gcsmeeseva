/** Prevent real emails during E2E — FormSubmit iframe POST is intercepted. */
export async function installFormSubmitMock(page) {
  await page.route(/formsubmit\.co/i, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true, message: "Mocked for E2E" }),
    });
  });
}