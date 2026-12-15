import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import {
  makeImageHeavyPdf,
  makeTextHeavyPdf,
} from "../../fixtures/pdf-fixtures";

const presets = [
  [50, "KB"],
  [100, "KB"],
  [200, "KB"],
  [300, "KB"],
  [500, "KB"],
  [1, "MB"],
  [2, "MB"],
  [5, "MB"],
] as const;

function selector(page: Page) {
  return page.getByRole("form", { name: "Choose your target size." });
}

test("all eight presets synchronize the controls and open an isolated workspace with the target set", async ({
  page,
}) => {
  const pdf = Buffer.from(await makeTextHeavyPdf(1));
  await page.goto("/");
  const form = selector(page);
  await expect(
    form.getByRole("button", { name: "100 KB", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(form.getByLabel("Custom size")).toHaveValue("100");
  await expect(form.getByLabel("Unit", { exact: true })).toHaveValue("kb");

  const presetLinks = page.getByRole("navigation", {
    name: "PDF compression preset pages",
  });
  for (const [size, unit] of presets) {
    const query = `target=${size}&unit=${unit.toLowerCase()}`;
    await expect(
      presetLinks.getByRole("link", { name: `Compress to ${size} ${unit}` }),
    ).toHaveAttribute("href", `/compress-pdf-to-${size}${unit.toLowerCase()}/`);
    const preset = form.getByRole("button", {
      name: `${size} ${unit}`,
      exact: true,
    });
    await preset.click();
    await expect(preset).toHaveAttribute("aria-pressed", "true");
    await expect(form.getByLabel("Custom size")).toHaveValue(String(size));
    await expect(form.getByLabel("Unit", { exact: true })).toHaveValue(
      unit.toLowerCase(),
    );
    const response = page.waitForResponse(
      (res) =>
        res.request().resourceType() === "document" &&
        new URL(res.url()).pathname === "/workspace/compress-pdf/",
    );
    await form
      .getByRole("button", {
        name: `Compress PDF to ${size} ${unit}`,
        exact: true,
      })
      .click();
    expect((await response).headers()["content-security-policy"]).toContain(
      "script-src-elem",
    );
    await expect(page).toHaveURL(`/workspace/compress-pdf/?${query}`);
    await expect(
      page.getByRole("region", { name: "Processing result" }),
    ).toHaveCount(0);
    await page
      .locator('input[type="file"]')
      .setInputFiles({
        name: "sample.pdf",
        mimeType: "application/pdf",
        buffer: pdf,
      });
    await expect(page.getByLabel(/Custom Target Size/i)).toBeChecked();
    await expect(page.getByLabel("Target Output Size")).toHaveValue(
      String(size),
    );
    await expect(page.getByLabel("Target size unit")).toHaveValue(unit);
    await page.goBack();
    await expect(form).toBeVisible();
  }
});

test("manual targets sync presets, enforce the engine limits, and submit with the keyboard", async ({
  page,
  browserName,
}) => {
  await page.goto("/");
  const form = selector(page);
  const input = form.getByLabel("Custom size");
  const unit = form.getByLabel("Unit", { exact: true });
  const action = form.getByRole("button", { name: /^Compress PDF/ });

  const preset = form.getByRole("button", { name: "50 KB", exact: true });
  await preset.focus();
  await page.keyboard.press("Space");
  await expect(preset).toHaveAttribute("aria-pressed", "true");
  await input.fill("500");
  await expect(
    form.getByRole("button", { name: "500 KB", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");

  for (const value of ["", "0", "9.99", "20000.01"]) {
    await input.fill(value);
    await expect(action).toBeDisabled();
    await expect(form.getByRole("alert")).toHaveText(
      "Enter a target between 10 KB and 20 MB.",
    );
  }
  await input.fill("10");
  await expect(action).toBeEnabled();
  await input.fill("20000");
  await expect(action).toBeEnabled();
  await unit.selectOption("mb");
  await input.fill("0.009");
  await expect(action).toBeDisabled();
  await input.fill("0.01");
  await expect(action).toBeEnabled();
  await input.fill("20");
  await expect(action).toBeEnabled();
  await input.fill("20.01");
  await expect(action).toBeDisabled();
  await input.fill("1.25");
  await expect(form.locator('button[aria-pressed="true"]')).toHaveCount(0);
  await expect(action).toHaveText("Compress PDF to 1.25 MB");
  await input.focus();
  await page.keyboard.press("Tab");
  await expect(unit).toBeFocused();
  if (browserName === "webkit") {
    await input.press("Enter");
  } else {
    await page.keyboard.press("Tab");
    await expect(action).toBeFocused();
    await page.keyboard.press("Enter");
  }
  await expect(page).toHaveURL("/workspace/compress-pdf/?target=1.25&unit=mb");
  await page.locator('input[type="file"]').setInputFiles({
    name: "custom-target.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await makeTextHeavyPdf(1)),
  });
  await expect(page.getByLabel("Target Output Size")).toHaveValue("1.25");
  await expect(page.getByLabel("Target size unit")).toHaveValue("MB");
});

test("the selector fits narrow and tablet widths without horizontal scrolling", async ({
  page,
}) => {
  await page.goto("/");
  const section = page.getByRole("region", {
    name: "Compress PDF to your required size.",
  });
  for (const width of [320, 360, 390, 768, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await section.evaluate((element) => element.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const action = selector(page).getByRole("button", {
      name: "Compress PDF to 100 KB",
    });
    expect((await action.boundingBox())?.height).toBeGreaterThanOrEqual(52);
    expect(
      (
        await selector(page)
          .getByRole("button", { name: "50 KB", exact: true })
          .boundingBox()
      )?.height,
    ).toBeGreaterThanOrEqual(44);
    await expect(section.locator("svg").first()).toBeVisible({
      visible: width >= 1024,
    });
  }
});

for (const [size, unit] of presets) {
  test(`compresses, verifies and downloads a PDF for the ${size} ${unit} target`, async ({
    page,
  }) => {
    const targetBytes = size * (unit === "MB" ? 1_000_000 : 1_000);
    await page.goto("/");
    const form = selector(page);
    await form.getByRole("button", { name: `${size} ${unit}`, exact: true }).click();
    await form
      .getByRole("button", { name: `Compress PDF to ${size} ${unit}`, exact: true })
      .click();
    const original = Buffer.from(await makeImageHeavyPdf(1, 750, 750));
    await page.locator('input[type="file"]').setInputFiles({
      name: "scan.pdf",
      mimeType: "application/pdf",
      buffer: original,
    });
    await page.getByRole("button", { name: "Compress PDF", exact: true }).click();
    const result = page.getByRole("region", { name: "Processing result" });
    await expect(result.getByText("Original file", { exact: true })).toBeVisible();
    await expect(result.getByText("Compressed file", { exact: true })).toBeVisible();
    await expect(result.getByText(/^Size (reduction|change)$/)).toBeVisible();

    const download = page.waitForEvent("download");
    await result.getByRole("button", { name: "Download PDF", exact: true }).click();
    const compressed = await readFile((await (await download).path())!);
    expect(compressed.length).toBeLessThanOrEqual(original.length);
    expect((await PDFDocument.load(compressed)).getPageCount()).toBe(1);
    const status = compressed.length <= targetBytes ? "achieved" : "could not be reached";
    await expect(
      result.getByText(`Requested target size (${size} ${unit}) ${status}`, { exact: false }),
    ).toBeVisible();
  });
}
