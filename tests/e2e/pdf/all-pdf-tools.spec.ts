import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { PDFDocument } from "pdf-lib";
import { unzipSync } from "fflate";
import {
  PDFEncryptionVerifier,
  QpdfEngineAdapter,
} from "../../../packages/pdf-engine/src/index";
import {
  TINY_PNG_RGBA,
  makeImageHeavyPdf,
  makeJpgWithExifOrientation,
  makeTextHeavyPdf,
} from "../../fixtures/pdf-fixtures";

async function downloadResultBytes(page: Page): Promise<Uint8Array> {
  const downloadPromise = page.waitForEvent("download", { timeout: 15_000 });
  await page.getByRole("region", { name: "Processing result" })
    .getByRole("button", { name: /^Download (PDF|JPG|PNG|ZIP)$/ })
    .click();

  const download = await downloadPromise;
  const dlPath = await download.path();
  expect(dlPath).toBeTruthy();
  return new Uint8Array(fs.readFileSync(dlPath!));
}

test.describe("E2E: All 14 PDF Tools, Encryption, Compression & Responsive UI", () => {
  test("homepage loads cleanly without loading WASM bundle eagerly", async ({
    page,
  }) => {
    const requestedUrls: string[] = [];
    page.on("request", (req) => requestedUrls.push(req.url()));
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    expect(pageErrors).toEqual([]);
    expect(requestedUrls.some((u) => u.includes("qpdf.wasm"))).toBe(false);
  });

  test("shows a safe file-specific error and keeps valid files available", async ({ page }) => {
    await page.goto("/workspace/compress-pdf/");
    const picker = page.locator("input[type='file']");
    await picker.setInputFiles({
      name: "broken.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("This is not a PDF document."),
    });

    const rejected = page.getByRole("region", { name: "Files that couldn’t be added" });
    await expect(rejected).toBeVisible();
    await expect(rejected.getByText("This file’s contents don’t match its type")).toBeVisible();
    await expect(rejected.getByText("This is not a PDF document.")).toHaveCount(0);

    await picker.setInputFiles({
      name: "valid.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await makeTextHeavyPdf(1)),
    });
    await expect(page.getByText("Selected files (1)")).toBeVisible();
    await page.getByRole("button", { name: "Compress PDF", exact: true }).click();
    const output = await downloadResultBytes(page);
    expect((await PDFDocument.load(output)).getPageCount()).toBe(1);
  });

  test("all 14 public PDF pages render without dev labels and navigate to isolated workspaces", async ({
    page,
  }) => {
    const slugs = [
      "merge-pdf",
      "split-pdf",
      "compress-pdf",
      "pdf-to-jpg",
      "jpg-to-pdf",
      "png-to-pdf",
      "pdf-to-png",
      "rotate-pdf",
      "remove-pdf-pages",
      "extract-pdf-pages",
      "organize-pdf",
      "add-page-numbers",
      "unlock-pdf",
      "protect-pdf",
    ];

    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const slug of slugs) {
      expect((await page.goto(`/${slug}/`))?.status()).toBe(200);
      const bodyText = await page.locator("body").innerText();
      expect(bodyText).not.toContain("Phase 2 Reference Interface");
      expect(bodyText).not.toContain("Engine Not Connected");
      await expect(page.locator(`a[href='/workspace/${slug}/']`).first()).toBeVisible();
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://pdftoolkit.in/${slug}/`);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", `https://pdftoolkit.in/${slug}/`);
      const structuredData = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(structuredData.join(" ")).toContain('"@type":"FAQPage"');
      expect(structuredData.join(" ")).toContain('"@type":"BreadcrumbList"');
      titles.add(await page.title());
      descriptions.add((await page.locator('meta[name="description"]').getAttribute("content")) ?? "");
    }
    expect(titles.size).toBe(slugs.length);
    expect(descriptions.size).toBe(slugs.length);
    expect(descriptions.has("")).toBe(false);
  });

  test("opens the workspace as a new document and activates its file picker", async ({ page }) => {
    await page.goto("/merge-pdf/");
    const workspaceDocument = page.waitForResponse(
      (response) => response.request().resourceType() === "document" &&
        new URL(response.url()).pathname === "/workspace/merge-pdf/"
    );
    await page.getByRole("link", { name: "Select PDF files" }).click();
    const response = await workspaceDocument;
    expect(response.status()).toBe(200);
    expect(response.headers()["content-security-policy"]).toContain("script-src-elem");
    await page.locator("input[type='file']").setInputFiles({
      name: "incoming.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await makeTextHeavyPdf(1)),
    });
    await expect(page.getByText("Arrange files (1)")).toBeVisible();
  });

  test("a missing page returns 404 and links to the live tool directory", async ({ page }) => {
    expect((await page.goto("/missing-pdf-tool/"))?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await page.getByRole("link", { name: "Browse PDF tools" }).click();
    await expect(page).toHaveURL(/\/tools\/$/);
    await expect(
      page.getByRole("heading", { name: "All Free Online PDF & Image Tools" })
    ).toBeVisible();
  });

  test("responsive viewports 320..1920 have zero horizontal overflow", async ({
    page,
  }) => {
    const widths = [320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1440, 1920];
    const routes = ["/", "/merge-pdf/", "/compress-pdf/", "/tools/", "/workspace/compress-pdf/", "/workspace/protect-pdf/"];

    for (const route of routes) {
      await page.goto(route);
      for (const w of widths) {
        await page.setViewportSize({ width: w, height: 900 });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(overflow, `Overflow at ${route} width ${w}px`).toBe(false);
      }
    }
    await page.setViewportSize({ width: 820, height: 390 });
    await page.goto("/merge-pdf/");
    await expect(page.getByRole("link", { name: "Select PDF files" })).toBeInViewport();
  });

  test("Merge PDF, Split PDF, Rotate PDF, Remove Pages, Extract Pages, Organize PDF, Add Page Numbers E2E", async ({
    page,
  }) => {
    const pdf2 = Buffer.from(await makeTextHeavyPdf(2));
    const pdf3 = Buffer.from(await makeTextHeavyPdf(3));

    // 1. Merge PDF
    await page.goto("/workspace/merge-pdf/");
    await page.locator("input[type='file']").setInputFiles([
      { name: "a.pdf", mimeType: "application/pdf", buffer: pdf2 },
      { name: "b.pdf", mimeType: "application/pdf", buffer: pdf3 },
    ]);
    await expect(page.getByText("Arrange files (2)")).toBeVisible();
    await page.getByRole("button", { name: "Merge PDF", exact: true }).click();
    const mergedBytes = await downloadResultBytes(page);
    const mergedDoc = await PDFDocument.load(mergedBytes);
    expect(mergedDoc.getPageCount()).toBe(5);

    // Starting again resets the workspace.
    await page.getByRole("button", { name: "Merge another PDF" }).click();
    await expect(page.getByText("Arrange files")).toHaveCount(0);

    // 2. Split PDF (every page -> ZIP)
    await page.goto("/workspace/split-pdf/");
    await page.locator("input[type='file']").setInputFiles({
      name: "split.pdf",
      mimeType: "application/pdf",
      buffer: pdf3,
    });
    await page.getByLabel("Split mode").selectOption("every-page");
    await page.getByRole("button", { name: "Split PDF", exact: true }).click();
    const splitZip = await downloadResultBytes(page);
    expect(splitZip[0]).toBe(0x50);
    expect(splitZip[1]).toBe(0x4b);
    expect(Object.keys(unzipSync(splitZip))).toHaveLength(3);

    // 3. Rotate PDF
    await page.goto("/workspace/rotate-pdf/");
    await page.locator("input[type='file']").setInputFiles({
      name: "rot.pdf",
      mimeType: "application/pdf",
      buffer: pdf2,
    });
    await page.getByRole("button", { name: "Rotate PDF", exact: true }).click();
    const rotBytes = await downloadResultBytes(page);
    const rotDoc = await PDFDocument.load(rotBytes);
    expect(rotDoc.getPage(0).getRotation().angle).toBe(90);

    // 4. Remove PDF Pages
    await page.goto("/workspace/remove-pdf-pages/");
    await page.locator("input[type='file']").setInputFiles({
      name: "rem.pdf",
      mimeType: "application/pdf",
      buffer: pdf3,
    });
    await page.getByRole("button", { name: /Page 2/i }).first().click();
    await page.getByRole("button", { name: "Remove pages", exact: true }).click();
    const remBytes = await downloadResultBytes(page);
    expect((await PDFDocument.load(remBytes)).getPageCount()).toBe(2);

    // 5. Extract PDF Pages
    await page.goto("/workspace/extract-pdf-pages/");
    await page.locator("input[type='file']").setInputFiles({
      name: "ext.pdf",
      mimeType: "application/pdf",
      buffer: pdf3,
    });
    await page.getByRole("button", { name: /Page 1/i }).first().click();
    await page.getByRole("button", { name: "Extract pages", exact: true }).click();
    const extBytes = await downloadResultBytes(page);
    expect((await PDFDocument.load(extBytes)).getPageCount()).toBe(1);

    // 6. Organize PDF
    await page.goto("/workspace/organize-pdf/");
    await page.locator("input[type='file']").setInputFiles({
      name: "org.pdf",
      mimeType: "application/pdf",
      buffer: pdf2,
    });
    await page.getByRole("button", { name: /Duplicate page/i }).first().click();
    await page.getByRole("button", { name: "Save PDF", exact: true }).click();
    const orgBytes = await downloadResultBytes(page);
    expect((await PDFDocument.load(orgBytes)).getPageCount()).toBe(3);

    // 7. Add Page Numbers
    await page.goto("/workspace/add-page-numbers/");
    await page.locator("input[type='file']").setInputFiles({
      name: "num.pdf",
      mimeType: "application/pdf",
      buffer: pdf2,
    });
    await page.getByRole("button", { name: "Add page numbers", exact: true }).click();
    const numBytes = await downloadResultBytes(page);
    expect((await PDFDocument.load(numBytes)).getPageCount()).toBe(2);
  });

  test("JPG to PDF, PNG to PDF, PDF to JPG, PDF to PNG E2E", async ({ page }) => {
    const jpgBuf = Buffer.from(makeJpgWithExifOrientation(6));
    const pngBuf = Buffer.from(TINY_PNG_RGBA);
    const pdf1 = Buffer.from(await makeTextHeavyPdf(1));

    // JPG to PDF
    await page.goto("/workspace/jpg-to-pdf/");
    await page.locator("input[type='file']").setInputFiles({
      name: "photo.jpg",
      mimeType: "image/jpeg",
      buffer: jpgBuf,
    });
    await page.getByRole("button", { name: "Convert to PDF", exact: true }).click();
    const j2p = await downloadResultBytes(page);
    expect((await PDFDocument.load(j2p)).getPageCount()).toBe(1);

    // PNG to PDF
    await page.goto("/workspace/png-to-pdf/");
    await page.locator("input[type='file']").setInputFiles({
      name: "shot.png",
      mimeType: "image/png",
      buffer: pngBuf,
    });
    await page.getByRole("button", { name: "Convert to PDF", exact: true }).click();
    const p2p = await downloadResultBytes(page);
    expect((await PDFDocument.load(p2p)).getPageCount()).toBe(1);

    // PDF to JPG
    await page.goto("/workspace/pdf-to-jpg/");
    await page.locator("input[type='file']").setInputFiles({
      name: "render.pdf",
      mimeType: "application/pdf",
      buffer: pdf1,
    });
    await page.getByRole("button", { name: "Convert to JPG", exact: true }).click();
    const jpgOut = await downloadResultBytes(page);
    expect(jpgOut[0]).toBe(0xff);
    expect(jpgOut[1]).toBe(0xd8);

    // PDF to PNG
    await page.goto("/workspace/pdf-to-png/");
    await page.locator("input[type='file']").setInputFiles({
      name: "render.pdf",
      mimeType: "application/pdf",
      buffer: pdf1,
    });
    await page.getByRole("button", { name: "Convert to PNG", exact: true }).click();
    const pngOut = await downloadResultBytes(page);
    expect(pngOut[0]).toBe(0x89);
    expect(pngOut[1]).toBe(0x50);
  });

  test("Compress PDF (WASM Worker), Protect PDF (AES-256), Unlock PDF & Encrypted Tool Flow E2E", async ({
    page,
  }) => {
    const imgPdfBytes = await makeImageHeavyPdf(1, 350, 350);
    const imgPdfBuf = Buffer.from(imgPdfBytes);

    // 1. Compress PDF via Web Worker + QPDF WASM
    await page.goto("/workspace/compress-pdf/");
    await page.locator("input[type='file']").setInputFiles({
      name: "scan.pdf",
      mimeType: "application/pdf",
      buffer: imgPdfBuf,
    });
    await expect(page.getByText("Selected files (1)")).toBeVisible();
    await page.getByRole("button", { name: "Compress PDF", exact: true }).click();
    await expect(page.getByText("Compression Details")).toBeVisible({
      timeout: 20_000,
    });
    const compBytes = await downloadResultBytes(page);
    expect(compBytes.length).toBeLessThan(imgPdfBytes.length);
    expect((await PDFDocument.load(compBytes)).getPageCount()).toBe(1);

    // 2. Protect PDF (AES-256 R6) & verify zero password persistence
    const secretPw = "BrowserE2E_Pass_2026!";
    await page.goto("/workspace/protect-pdf/");
    await page.locator("input[type='file']").setInputFiles({
      name: "secret-doc.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await makeTextHeavyPdf(2)),
    });
    await page.locator("#protect-new-password").fill(secretPw);
    await page.locator("#protect-confirm-password").fill(secretPw);
    await page.getByRole("button", { name: "Protect PDF", exact: true }).click();
    const protectedBytes = await downloadResultBytes(page);

    // Verify zero password storage in localStorage / sessionStorage / cookies
    const storageDump = await page.evaluate(() => ({
      local: JSON.stringify(localStorage),
      session: JSON.stringify(sessionStorage),
      cookie: document.cookie,
    }));
    expect(storageDump.local).not.toContain(secretPw);
    expect(storageDump.session).not.toContain(secretPw);
    expect(storageDump.cookie).not.toContain(secretPw);

    const encVerify = await PDFEncryptionVerifier.verifyEncryptedOutput(
      protectedBytes,
      secretPw
    );
    expect(encVerify.valid).toBe(true);

    // 3. Encrypted PDF flow inside Rotate PDF modal
    await page.goto("/workspace/rotate-pdf/");
    await page.locator("input[type='file']").setInputFiles({
      name: "locked.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(protectedBytes),
    });
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.locator("#pdf-password-input").fill("WrongPassword000");
    await page.getByRole("button", { name: /Unlock Document/i }).click();
    await expect(page.getByRole("dialog").getByRole("alert")).toContainText("Incorrect password");

    await page.locator("#pdf-password-input").fill(secretPw);
    await page.getByRole("button", { name: /Unlock Document/i }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.getByRole("button", { name: "Rotate PDF", exact: true }).click();
    const rotatedFromLocked = await downloadResultBytes(page);
    expect((await PDFDocument.load(rotatedFromLocked)).getPageCount()).toBe(2);

    // 4. Unlock PDF
    await page.goto("/workspace/unlock-pdf/");
    await page.locator("input[type='file']").setInputFiles({
      name: "locked.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(protectedBytes),
    });
    await expect(page.getByText(/Detected Encryption/i)).toBeVisible();
    await page.locator("#unlock-pdf-password").fill(secretPw);
    const authorized = page.getByRole("checkbox", { name: /I confirm I am authorized/ });
    await page.getByText(/I confirm I am authorized/).click();
    await expect(authorized).toBeChecked();
    await page.getByRole("button", { name: "Unlock PDF", exact: true }).click();
    const unlockedBytes = await downloadResultBytes(page);
    const checkUnlocked = await QpdfEngineAdapter.checkIntegrity(unlockedBytes);
    expect(checkUnlocked.valid).toBe(true);
    expect((await PDFDocument.load(unlockedBytes)).getPageCount()).toBe(2);

    // 5. Cleanup ("Delete File") & invalid file rejection
    await page.getByRole("button", { name: /Delete File/i }).click();
    await expect(page.locator("section[aria-label='Processing result']")).toHaveCount(0);
    await page.locator("input[type='file']").setInputFiles({
      name: "fake.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("NOT_A_REAL_PDF_FILE"),
    });
    await expect(
      page.locator("main").getByRole("alert").first()
    ).toBeVisible();
  });
});
