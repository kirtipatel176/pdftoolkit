import { expect, test, type Page } from "@playwright/test";
import { PDFDocument, PDFName } from "pdf-lib";
import { readFile } from "node:fs/promises";
import { QpdfEngineAdapter } from "../../../packages/pdf-engine/src";

async function download(page: Page) {
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PDF", exact: true }).click();
  const file = await pending;
  return {
    name: file.suggestedFilename(),
    bytes: new Uint8Array(await readFile((await file.path())!)),
  };
}

test("uploads a browser printout with code, cleans a script, and downloads the Unicode filename", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Print to PDF is Chromium-only.");
  await page.setContent(
    "<pre>/JS /Launch /AA &lt;html&gt; &lt;script&gt;</pre>",
  );
  const printed = await page.pdf();
  await page.goto("/workspace/merge-pdf/");
  const scripted = await PDFDocument.create();
  scripted.addPage();
  scripted.addJavaScript("example", "void 0");
  await page.locator('input[type="file"]').setInputFiles([
    { name: "notes", mimeType: "application/octet-stream", buffer: printed },
    {
      name: "student.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await scripted.save()),
    },
  ]);
  await expect(page.getByText(/We removed 1 script/)).toBeVisible();
  await expect(page.getByText(/Pages 2\/300/)).toBeVisible();
  await page.getByLabel("Name your file (optional)").fill("પરીક્ષા-अभ्यास");
  await page.getByRole("button", { name: "Merge PDF", exact: true }).click();
  const result = await download(page);
  expect(result.name).toBe("પરીક્ષા-अभ्यास.pdf");
  expect((await PDFDocument.load(result.bytes)).getPageCount()).toBe(2);
});

test("blocks actual launch actions and lets the user dismiss the error", async ({
  page,
}) => {
  const doc = await PDFDocument.create();
  doc.addPage();
  doc.catalog.set(PDFName.of("OpenAction"), doc.context.obj({ S: "Launch" }));
  await page.goto("/workspace/rotate-pdf/");
  await page
    .locator('input[type="file"]')
    .setInputFiles({
      name: "test.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await doc.save()),
    });
  await expect(page.getByText(/This PDF can launch programs/)).toBeVisible();
  await page.getByRole("button", { name: /Dismiss error/ }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
});

test("owner-only PDF opens without prompting, and the download can be re-protected", async ({
  page,
}) => {
  const doc = await PDFDocument.create();
  doc.addPage();
  const original = await QpdfEngineAdapter.encrypt(await doc.save(), {
    userPassword: "",
    ownerPassword: "OwnerPass123",
  });
  await page.goto("/workspace/compress-pdf/");
  await page
    .locator('input[type="file"]')
    .setInputFiles({
      name: "owner.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(original),
    });
  await expect(page.getByText("Selected files (1)")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByText(/Re-protect output/).click();
  await page.locator("#reprotect-password").fill("ABcd1234");
  await page.getByRole("button", { name: "Compress PDF", exact: true }).click();
  const result = await download(page);
  expect((await QpdfEngineAdapter.checkIntegrity(result.bytes, "")).valid).toBe(
    false,
  );
  expect(
    (await QpdfEngineAdapter.checkIntegrity(result.bytes, "ABcd1234")).valid,
  ).toBe(true);
});
