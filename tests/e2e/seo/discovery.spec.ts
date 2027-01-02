import { expect, test } from "@playwright/test";

test("homepage opens canonical size results by keyboard and keeps private presets isolated", async ({
  page,
}) => {
  // A static export may remain online across the New Year.
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.clock.setFixedTime(new Date("2035-01-01T12:00:00Z"));
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const quick = page.getByRole("navigation", { name: "Quick tools" });
  await expect(quick.getByRole("link")).toHaveCount(4);
  await expect(page.locator('footer a[href="/guides/"]')).toHaveCount(1);
  const search = page.locator("#universal-tool-search");
  await search.fill("pdf compressor 100kb");
  await expect(page.getByRole("option").first()).toContainText(
    "Compress PDF to 100 KB",
  );
  expect(errors).toEqual([]);
  await search.press("Enter");
  await expect(page).toHaveURL(/\/compress-pdf-to-100kb\/$/);
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
    "href",
    "https://pdftoolkit.in/compress-pdf-to-100kb/",
  );
  await expect(
    page.locator("#google-analytics-gtag, [data-ad-placement]"),
  ).toHaveCount(0);
  await expect(
    page.getByRole("navigation", { name: "PDF size help" }).getByRole("link"),
  ).toHaveCount(3);
  await page.goto("/");
  await quick.getByRole("link", { name: "Compress PDF to 100 KB" }).click();
  await expect(
    page.locator('[data-processing-preset="compress-pdf-to-100kb"]'),
  ).toBeVisible();
  await expect(
    page.locator("#google-analytics-gtag, [data-ad-placement]"),
  ).toHaveCount(0);
  await page.goto("/");
  await search.fill("compress pdf to 1.5 mb");
  await expect(
    page.getByRole("link", { name: /Open Compress PDF with 1.5 MB/ }),
  ).toHaveAttribute("href", "/compress-pdf/?target=1.5&unit=mb");
});

for (const analytics of [true, false]) {
  test(
    "public tool selection respects analytics consent " + analytics,
    async ({ page }) => {
      await page.route(/^https:/, (r) => r.abort());
      await page.addInitScript((analytics) => {
        localStorage.setItem(
          "pdftoolkit_ad_consent_v1",
          JSON.stringify({ status: "custom", analytics, advertising: false }),
        );
      }, analytics);
      await page.goto("/merge-pdf/");
      await page.waitForLoadState("networkidle");
      const link = page.getByRole("link", { name: "Select PDF files" });
      await link.evaluate((el) => {
        el.addEventListener("click", (e) => e.preventDefault());
        window.gtag = (...args) => {
          if (args[1] === "tool_selected")
            document.body.dataset.selection = JSON.stringify(args);
        };
      });
      await link.click();
      expect(await page.locator("body").getAttribute("data-selection")).toBe(
        analytics
          ? JSON.stringify(["event", "tool_selected", { toolId: "merge-pdf" }])
          : null,
      );
    },
  );
}
