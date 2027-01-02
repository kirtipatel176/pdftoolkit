import { expect, test, type Locator, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { unzipSync } from "fflate";
import { PDFDocument } from "pdf-lib";
import { makeTextHeavyPdf } from "../../fixtures/pdf-fixtures";

const sponsor = "https://araplhn.org/test";

async function selectPdf(page: Page) {
  await page.locator('input[type="file"]').setInputFiles({
    name: "sample.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await makeTextHeavyPdf(2)),
  });
}

async function save(page: Page, button: Locator) {
  await expect(button).toBeEnabled({ timeout: 15_000 });
  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 10_000 }),
    button.click(),
  ]);
  return readFile(await download.path());
}

test("a failed PDF save can be retried without processing again", async ({
  page,
}) => {
  await page.goto("/workspace/rotate-pdf/");
  await selectPdf(page);
  await page.getByRole("button", { name: "Rotate PDF", exact: true }).click();
  const result = page.getByRole("region", { name: "Processing result" });
  const download = result.getByRole("button", { name: "Download PDF" });
  await expect(download).toBeEnabled();
  await page.evaluate(() => {
    const original = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      HTMLAnchorElement.prototype.click = original;
      throw new Error("Browser refused download");
    };
  });
  await download.click();
  await expect(result.getByRole("alert")).toBeVisible();
  const bytes = await save(
    page,
    result.getByRole("button", { name: "Retry download" }),
  );
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPageCount()).toBe(2);
  expect(doc.getPage(0).getRotation().angle).toBe(90);
  await expect(result.getByRole("alert")).toHaveCount(0);
  await expect(download).toBeEnabled();
});

test.describe("Configured advertising — direct PDF downloads", () => {
  test.skip(
    process.env.E2E_LIVE_ADS !== "true",
    "Requires the ads-enabled build",
  );
  test.use({ timezoneId: "Asia/Kolkata" });

  test.beforeEach(async ({ context }) => {
    // Even a regression must never navigate to a real advertiser.
    await context.route(/^https:/, (route) => route.abort());
  });

  test("accepted ads never intercept ZIP, repeat or individual downloads", async ({
    page,
    context,
  }) => {
    await page.goto("/split-pdf/");
    await page.getByRole("button", { name: "Accept All" }).click();
    await expect(
      page.getByRole("link", { name: /Visit sponsor/ }),
    ).toHaveAttribute("href", sponsor);
    await page.goto("/workspace/split-pdf/");
    const requests: string[] = [];
    context.on("request", (request) => {
      if (request.url().startsWith("https:")) requests.push(request.url());
    });
    const popups: Page[] = [];
    context.on("page", (tab) => popups.push(tab));
    await selectPdf(page);
    await page.getByLabel("Split mode").selectOption("every-page");
    await page.getByRole("button", { name: "Split PDF", exact: true }).click();
    const zip = page.getByRole("button", { name: "Download ZIP", exact: true });
    const first = await save(page, zip);
    const files = unzipSync(first);
    expect(Object.keys(files)).toHaveLength(2);
    expect((await save(page, zip)).equals(first)).toBe(true);
    for (const [name, data] of Object.entries(files)) {
      const file = await save(
        page,
        page.getByRole("button", { name, exact: true }),
      );
      expect(file.equals(data)).toBe(true);
      expect((await PDFDocument.load(file)).getPageCount()).toBe(1);
    }
    await expect(page).toHaveURL(/\/workspace\/split-pdf\/$/);
    expect(popups).toHaveLength(0);
    expect(requests).toEqual([]);
  });

  for (const consent of ["pending", "accepted"] as const) {
    test(`mobile PDF preset downloads with blocked popups and ${consent} consent`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      if (consent === "accepted") {
        await page.goto("/compress-pdf/");
        await page.getByRole("button", { name: "Accept All" }).click();
        await expect(
          page.getByRole("link", { name: /Visit sponsor/ }),
        ).toHaveAttribute("href", sponsor);
      }
      await page.addInitScript(() => {
        window.open = () => {
          document.documentElement.dataset.popupAttempt = "true";
          return null;
        };
      });
      await page.goto("/compress-pdf-to-100kb/");
      await selectPdf(page);
      await page
        .getByRole("button", { name: "Compress PDF", exact: true })
        .filter({ visible: true })
        .first()
        .click();
      const pdf = await save(
        page,
        page.getByRole("button", { name: "Download PDF", exact: true }),
      );
      expect((await PDFDocument.load(pdf)).getPageCount()).toBe(2);
      await expect(page).toHaveURL(/\/compress-pdf-to-100kb\/$/);
      await expect(
        page.locator("[data-popup-attempt], [data-ad-placement]"),
      ).toHaveCount(0);
      await expect(
        page.getByLabel("Advertisement privacy consent"),
      ).toHaveCount(0);
    });
  }
});
