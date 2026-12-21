import { test, expect, type Page } from "@playwright/test";
import { PDFDocument, PDFName, PDFDict, PDFRawStream } from "pdf-lib";
import { inflateSync } from "node:zlib";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { STUDIO_TOOLS } from "../../../packages/tool-registry/src/studio";
import { ImageValidationEngine } from "../../../packages/validation-engine/src";
import { makeJpgWithExifOrientation } from "../../fixtures/pdf-fixtures";
async function fixture(page: Page, ext = "png", w = 360, h = 240) {
  if (ext === "webp") {
    const { createCanvas } = createRequire(process.cwd() + "/package.json")(
      process.cwd() +
        "/node_modules/.pnpm/@napi-rs+canvas@1.2.1/node_modules/@napi-rs/canvas/index.js",
    );
    const c = createCanvas(w, h);
    const ctx = c.getContext("2d");
    ctx.fillRect(10, 10, 120, 60);
    return {
      name: "graphic.webp",
      mimeType: "image/webp",
      buffer: c.toBuffer("image/webp", 90),
    };
  }
  const src = await page.evaluate(
    ({ ext, w, h }) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#db2026";
      ctx.fillRect(12, 10, w / 3, h / 2);
      ctx.strokeStyle = "#102040";
      ctx.beginPath();
      ctx.moveTo(12, h / 2);
      ctx.lineTo(w - 10, h / 3);
      ctx.stroke();
      return c
        .toDataURL("image/" + (ext === "jpg" ? "jpeg" : ext))
        .split(",")[1]!;
    },
    { ext, w, h },
  );
  return {
    name: "input." + ext,
    mimeType: "image/" + (ext === "jpg" ? "jpeg" : ext),
    buffer: Buffer.from(src, "base64"),
  };
}
async function inputPdf() {
  const pdf = await PDFDocument.create();
  pdf
    .addPage([300, 480])
    .drawText(
      "JavaScript HTML CSS Python Java C++ SQL /JS https://example.org",
      { size: 8, x: 15, y: 400 },
    );
  pdf.addPage([480, 300]);
  return {
    name: "code.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  };
}
async function download(page: Page, ext: string) {
  const [dl] = await Promise.all([
    page.waitForEvent("download"),
    page
      .getByRole("button", {
        name: "Download " + ext.toUpperCase(),
        exact: true,
      })
      .click(),
  ]);
  expect(dl.suggestedFilename()).toMatch(new RegExp("\\." + ext + "$"));
  const buf = await readFile((await dl.path())!);
  expect(buf.length).toBeGreaterThan(0);
  return buf;
}
for (const tool of STUDIO_TOOLS)
  test("Studio export " + tool.id, async ({ page }, testInfo) => {
    const id = tool.id,
      pdf = id.endsWith("-pdf") || id === "pdf-page-counter",
      multi = ["image-to-pdf", "merge-images", "photo-collage-maker"].includes(
        id,
      );
    const requests: string[] = [];
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    page.on("request", (r) => {
      if (
        !["GET", "HEAD"].includes(r.method()) ||
        (/^https?:/.test(r.url()) && !r.url().startsWith("http://127.0.0.1"))
      )
        requests.push(r.url());
    });
    await page.route(/^https:\/\//, (r) => r.abort());
    expect((await page.goto("/" + id + "/"))?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    // No speculative navigation while a visitor is entering a private workspace.
    const prefetches = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .map((r) => new URL(r.name))
        .filter((u) => u.searchParams.has("_rsc"))
        .map((u) => u.pathname),
    );
    expect(prefetches).toEqual([]);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      "https://pdftoolkit.in/" + id + "/",
    );

    await page
      .locator('a[href="/workspace/' + id + '/"]')
      .first()
      .click();
    await expect(page.locator("h1")).toHaveText(tool.name);
    requests.length = 0;
    const pic = await fixture(page);
    const input = page.locator(".upload input").first();
    await input.setInputFiles(
      multi
        ? [
            pic,
            { ...pic, name: "empty.png", buffer: Buffer.alloc(0) },
            await fixture(page, "jpg"),
            await fixture(page, "webp"),
          ]
        : pdf
          ? await inputPdf()
          : pic,
    );
    await expect(page.locator(".fileInfo")).toBeVisible();
    if (multi) {
      await expect(page.locator(".row")).toHaveCount(3);
      await expect(page.getByText(/file is empty/)).toBeVisible();
      await page.getByRole("button", { name: "Move down" }).first().click();
    }
    expect(errors).toEqual([]);
    expect(requests).toEqual([]);
    if (id === "pdf-page-counter") {
      await expect(page.getByText("2 pages")).toBeVisible();
      return;
    }
    if (id === "image-dimension-checker") {
      await expect(page.getByText(/360 × 240 px · 3:2/)).toBeVisible();
      return;
    }
    if (id === "passport-size-photo-maker")
      await page.getByLabel("Create a print sheet PDF").check();
    if (id === "exam-photo-signature-resizer")
      await page.getByLabel("Find an application").fill("GATE");
    if (id === "add-text-to-image")
      await page.getByLabel("Text", { exact: true }).fill("Sample");
    if (id === "sign-pdf") {
      await page.getByLabel("Signature method").selectOption("Text");
      await page.getByLabel("Type your name").fill("My mark");
    }
    if (id === "rotate-image")
      await page.getByText("90°", { exact: true }).click();
    if (id === "flip-image")
      await page.getByText("Horizontal", { exact: true }).click();
    await page.locator("button[type=submit]").click({ timeout: 8000 });
    await expect(page.getByRole("region", { name: "Result" })).toBeVisible();
    const ext = pdf
      ? "pdf"
      : id.includes("resizer") ||
          id.includes("passport") ||
          id.includes("background")
        ? "jpg"
        : "png";
    const b = await download(page, ext);
    expect(errors).toEqual([]);
    if (ext === "pdf") {
      const doc = await PDFDocument.load(b);
      expect(doc.getPageCount()).toBe(multi || id.includes("blank") ? 3 : 2);
      if (id === "watermark-pdf" || id === "sign-pdf")
        expect(doc.getPage(0).node.Resources()?.toString()).toContain("Image");
    } else {
      const check = ImageValidationEngine.validate(b, ext);
      expect(check.valid).toBe(true);
      if (id === "rotate-image")
        expect([check.width, check.height]).toEqual([240, 360]);
      if (id === "passport-size-photo-maker") {
        expect([check.width, check.height]).toEqual([413, 531]);
        expect(b.readUInt16BE(14)).toBe(300);
        expect(b.readUInt16BE(16)).toBe(300);
        const sheet = await download(page, "pdf");
        await testInfo.attach("sheet", {
          body: sheet,
          contentType: "application/pdf",
        });
        const doc = await PDFDocument.load(sheet);
        expect(doc.getPage(0).getWidth()).toBeCloseTo((210 * 72) / 25.4);
        expect(await download(page, "jpg")).toEqual(b);
        await page.getByLabel("Width (mm)").fill("30");
        await expect(page.getByRole("region", { name: "Result" })).toHaveCount(
          0,
        );
      }
    }
    expect(requests).toEqual([]);
    await page.getByText("Clear All Files").click();
    await expect(page.locator(".fileInfo")).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL("/" + id + "/");
  });
test("applications respect live capture, manual rules and mobile widths", async ({
  page,
}) => {
  await page.goto("/workspace/exam-photo-signature-resizer/");
  const find = page.getByLabel("Find an application");
  for (const name of ["Aadhaar", "Instant e-PAN", "SSC CGL"]) {
    await find.fill(name);
    await expect(page.locator(".upload")).toHaveCount(0);
  }
  await page.getByRole("button", { name: "Signature", exact: true }).click();
  await expect(page.getByText(/JPG 10–20 KB/)).toBeVisible();
  await find.fill("OJAS");
  await expect(page.getByText(/latest examination notification/)).toBeVisible();
  await find.fill("GATE");
  await page
    .locator(".upload input")
    .first()
    .setInputFiles(await fixture(page, "png", 640, 140));
  await expect(page.locator(".fileInfo")).toBeVisible();
  for (const width of [
    320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1440, 1920,
  ]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
});
test("detects EXIF rotation, rejects disguised input and retains the original", async ({
  page,
}) => {
  await page.goto("/workspace/image-dimension-checker/");
  const pic = await fixture(page, "jpg", 480, 210);
  const exif = Buffer.from(makeJpgWithExifOrientation(6)).subarray(2, 38);
  const input = page.locator(".upload input").first();
  await input.setInputFiles({
    ...pic,
    buffer: Buffer.concat([
      pic.buffer.subarray(0, 2),
      exif,
      pic.buffer.subarray(2),
    ]),
  });
  await expect(page.getByText(/210 × 480 px/)).toBeVisible();
  await input.setInputFiles({ ...pic, name: "wrong.png" });
  await expect(page.locator("main").getByRole("alert")).toBeVisible();
  await expect(page.getByText(/210 × 480 px/)).toBeVisible();
});

test("signature size limits and PNG density use actual bytes", async ({
  page,
}) => {
  await page.goto("/workspace/signature-resizer/");
  const input = page.locator(".upload input").first();
  await input.setInputFiles(await fixture(page, "png", 450, 150));
  await page.getByText("Fit handwriting on white paper").click();
  await page.getByLabel("Output format").selectOption("PNG");
  await page.getByLabel("Preserve transparency").check();
  await page.getByLabel("Min KB").fill("50");
  await page.getByRole("button", { name: "Create image" }).click();
  await expect(page.getByText(/smaller than the application/)).toBeVisible();
  const b = await download(page, "png");
  const i = b.indexOf("pHYs");
  expect(i).toBeGreaterThan(0);
  expect(b.readUInt32BE(i + 4)).toBe(11811);
  expect(ImageValidationEngine.validate(b, "png")).toMatchObject({
    width: 150,
    height: 50,
    valid: true,
    hasTransparency: true,
  });
  await page.getByLabel("Min KB").fill("0");
  await page.getByLabel("Max KB").fill("1");
  await page.getByLabel("General size").selectOption("450 × 150 px");
  await page.getByRole("button", { name: "Create image" }).click();
  const next = await download(page, "png");
  expect(next.length).toBeGreaterThan(1000);
  await expect(page.getByText(/exceeds the permitted/)).toBeVisible();
});
test("cancelling an encode cannot publish stale results or repeat a job", async ({
  page,
}) => {
  await page.goto("/workspace/passport-size-photo-maker/");
  await page
    .locator(".upload input")
    .first()
    .setInputFiles(await fixture(page, "jpg", 2400, 3200));
  await page.evaluate(() => {
    const original = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, type, quality) {
      HTMLCanvasElement.prototype.toBlob = original;
      original.call(
        this,
        (blob) => {
          document.documentElement.dataset.encoding = "pending";
          window.addEventListener("release-encode", () => callback(blob), {
            once: true,
          });
        },
        type,
        quality,
      );
    };
  });
  await page.getByRole("button", { name: "Create image" }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-encoding",
    "pending",
  );
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.getByLabel("General size").selectOption("1 × 1 in");
  await page.evaluate(() => window.dispatchEvent(new Event("release-encode")));
  await page.locator("form").evaluate((form: HTMLFormElement) => {
    form.requestSubmit();
    form.requestSubmit();
  });
  const result = await download(page, "jpg");
  expect(ImageValidationEngine.validate(result, "jpg")).toMatchObject({
    valid: true,
    width: 300,
    height: 300,
  });
  await expect(page.getByRole("region", { name: "Result" })).toHaveCount(1);
});
test("drawn signature and logo PDF placement survive reopening", async ({
  page,
}) => {
  for (const id of ["sign-pdf", "watermark-pdf"]) {
    await page.goto("/workspace/" + id + "/");
    await page.locator(".upload input").setInputFiles(await inputPdf());
    if (id === "sign-pdf") {
      const pen = page.locator("canvas.pen");
      await pen.scrollIntoViewIfNeeded();
      const box = (await pen.boundingBox())!;
      await page.mouse.move(box.x + 30, box.y + 30);
      await page.mouse.down();
      await page.mouse.move(box.x + 120, box.y + 55, { steps: 10 });
      await page.mouse.up();
    } else {
      await page
        .getByRole("combobox", { name: "Watermark", exact: true })
        .selectOption("Upload");
      await page.getByLabel("Logo").setInputFiles(await fixture(page));
      await page.getByPlaceholder("All pages or e.g. 1, 3-5").fill("1");
    }
    await page.getByRole("button", { name: "Create PDF" }).click();
    const doc = await PDFDocument.load(await download(page, "pdf"));
    expect(doc.getPage(0).node.Resources()?.toString()).toContain("Image");
    // Inspect the actual embedded alpha mask independently of the editor.
    const images = doc
      .getPage(0)
      .node.Resources()!
      .lookup(PDFName.of("XObject"), PDFDict);
    const image = images.lookup(images.keys()[0]!, PDFRawStream);
    const alpha = image.dict.lookup(PDFName.of("SMask"), PDFRawStream);
    const bytes = inflateSync(alpha.contents);
    const width = Number(alpha.dict.get(PDFName.of("Width"))?.toString());
    const height = Number(alpha.dict.get(PDFName.of("Height"))?.toString());
    expect(bytes.length).toEqual(width * height);
    const first = bytes.findIndex((v) => v > 0),
      last = bytes.findLastIndex((v) => v > 0);
    expect(first).toBeGreaterThan(bytes.length * 0.26);
    expect(last).toBeLessThan(bytes.length * 0.74);
    let left = width,
      right = 0;
    bytes.forEach((value, i) => {
      if (value) {
        left = Math.min(left, i % width);
        right = Math.max(right, i % width);
      }
    });
    expect(left).toBeGreaterThan(width * 0.23);
    expect(right).toBeLessThan(width * 0.77);
    expect(right).toBeGreaterThan(left);
    expect(doc.getPage(1).node.Resources()?.toString() ?? "").not.toContain(
      "Image",
    );
  }
});

test("real JPEG targets use actual byte counts and fixed frames", async ({
  page,
}) => {
  await page.goto("/workspace/signature-resizer/");
  const src = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 1120;
    c.height = 560;
    const ctx = c.getContext("2d")!;
    const pixels = ctx.createImageData(c.width, c.height);
    let seed = 31;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      pixels.data.set([seed & 255, seed >>> 16, seed >>> 24, 255], i);
    }
    ctx.putImageData(pixels, 0, 0);
    return c.toDataURL("image/jpeg", 0.94).split(",")[1]!;
  });
  const pic = {
    name: "scan.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(src, "base64"),
  };
  await page.locator(".upload input").first().setInputFiles(pic);
  await page.getByLabel("General size").selectOption("Custom");
  for (const [width, height, min, max] of [
    [450, 150, 10, 20],
    [140, 60, 0, 20],
    [200, 230, 0, 100],
    [1024, 640, 0, 1],
  ] as const) {
    await page.getByLabel("Width (px)").fill(String(width));
    await page.getByLabel("Height (px)").fill(String(height));
    await page.getByLabel("Min KB").fill(String(min));
    await page.getByLabel("Max KB").fill(String(max));
    await page.getByRole("button", { name: "Create image" }).click();
    const result = await download(page, "jpg");
    expect(ImageValidationEngine.validate(result, "jpg")).toMatchObject({
      width,
      height,
      valid: true,
    });
    const panel = page.getByRole("region", { name: "Result" });
    if (max === 1) {
      expect(result.length).toBeGreaterThan(1000);
      await expect(panel).toContainText("Check the file size");
    } else {
      expect(result.length).toBeGreaterThanOrEqual(min * 1000);
      expect(result.length).toBeLessThanOrEqual(max * 1000);
      await expect(panel).toContainText("Your file is ready");
    }
  }
});

test("native image load and manual download work without decode and share", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLImageElement.prototype, "decode", {
      value: undefined,
    });
    Object.defineProperty(navigator, "canShare", { value: undefined });
  });
  await page.goto("/workspace/image-background-color/");
  await page
    .locator(".upload input")
    .first()
    .setInputFiles(await fixture(page));
  await expect(page.locator(".fileInfo")).toBeVisible();
  await page.getByLabel("Background colour").fill("#00aa00");
  await page.getByRole("button", { name: "Create image" }).click();
  const result = await download(page, "jpg");
  const rgb = await page.evaluate(async (src) => {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = "data:image/jpeg;base64," + src;
    });
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.drawImage(img, -330, -200);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data);
  }, result.toString("base64"));
  expect(rgb[0]).toBeLessThan(10);
  expect(rgb[1]).toBeGreaterThan(160);
  expect(rgb[2]).toBeLessThan(10);
  expect(rgb[3]).toBe(255);
});
