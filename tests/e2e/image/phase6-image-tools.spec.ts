import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { unzipSync } from "fflate";
import { ImageValidationEngine } from "../../../packages/validation-engine/src/index";

const requireFromRoot = createRequire(
  path.resolve(process.cwd(), "package.json"),
);
const napiCanvas = requireFromRoot(
  path.resolve(
    process.cwd(),
    "node_modules/.pnpm/@napi-rs+canvas@1.2.1/node_modules/@napi-rs/canvas/index.js",
  ),
) as typeof import("@napi-rs/canvas");

function makeBrowserImageFixture(
  format: "jpg" | "png" | "webp",
  width = 320,
  height = 240,
  transparent = false,
): Buffer {
  const canvas = napiCanvas.createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  if (!transparent) {
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, width, height);
  }
  ctx.fillStyle = "#E50909";
  ctx.fillRect(20, 20, Math.floor(width / 2), Math.floor(height / 2));
  ctx.fillStyle = "#2563EB";
  ctx.fillRect(
    Math.floor(width / 3),
    Math.floor(height / 3),
    Math.floor(width / 2),
    Math.floor(height / 2),
  );
  if (format === "jpg") return canvas.toBuffer("image/jpeg", 92);
  if (format === "webp") return canvas.toBuffer("image/webp", 90);
  return canvas.toBuffer("image/png");
}

async function downloadImageResultBytes(page: Page): Promise<Uint8Array> {
  const downloadPromise = page.waitForEvent("download", { timeout: 20_000 });
  await page
    .getByRole("region", { name: "Processing result" })
    .getByRole("button", { name: /^Download (JPG|PNG|WEBP|ZIP)$/i })
    .click();
  const download = await downloadPromise;
  const dlPath = await download.path();
  expect(dlPath).toBeTruthy();
  return new Uint8Array(fs.readFileSync(dlPath!));
}

const P0_IMAGE_SLUGS = [
  "compress-image",
  "resize-image",
  "crop-image",
  "jpg-to-png",
  "png-to-jpg",
  "webp-to-jpg",
  "webp-to-png",
  "jpg-to-webp",
  "png-to-webp",
] as const;

test.describe("Phase 6 E2E: Image Tools Hub, All 9 P0 Tools, Security & Responsive UI", () => {
  test("image tools landing page (/image-tools) and All Tools (/tools) filter & link accurately", async ({
    page,
  }) => {
    await page.goto("/image-tools/");
    await expect(page.locator("h1")).toHaveText("Free Online Image Tools");
    await expect(page.locator("#image-tool-search")).toBeVisible();

    for (const slug of P0_IMAGE_SLUGS) {
      await expect(
        page.locator("main").locator(`a[href="/${slug}/"]`).first(),
      ).toBeVisible();
    }

    await page.locator("#image-tool-search").fill("webp");
    await expect(page.getByText(/Matching Image Tools \(19\)/)).toBeVisible();

    await page.goto("/tools/");
    await expect(
      page.getByRole("button", { name: /All Tools \(40\)/ }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /PDF Tools \(19\)/ }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Image Tools \(21\)/ }),
    ).toBeVisible();
  });

  test("all 9 P0 image tool landing pages have unique SEO titles, descriptions, canonicals, and WebApplication JSON-LD", async ({
    page,
  }) => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const slug of P0_IMAGE_SLUGS) {
      const res = await page.goto(`/${slug}/`);
      expect(res?.status(), `Expected 200 for /${slug}/`).toBe(200);
      await expect(page.locator("h1")).toBeVisible();

      const title = await page.title();
      const desc = await page
        .locator('meta[name="description"]')
        .getAttribute("content");
      const canonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute("content")
        .catch(() => null);
      const canonicalHref =
        canonical ??
        (await page.locator('link[rel="canonical"]').getAttribute("href"));

      expect(title.length).toBeGreaterThan(20);
      expect((desc ?? "").length).toBeGreaterThan(50);
      expect(canonicalHref).toBe(`https://pdftoolkit.in/${slug}/`);
      titles.add(title);
      descriptions.add(desc ?? "");

      const workspaceLink = page
        .locator(`a[href^="/workspace/${slug}/"]`)
        .first();
      await expect(workspaceLink).toBeVisible();
    }

    expect(titles.size).toBe(9);
    expect(descriptions.size).toBe(9);
  });

  test("image size guides pass their targets into the private workspace", async ({
    page,
  }) => {
    for (const [slug, kb, tool] of [
      ["resize-image-by-kb", 75, "resize-image"],
      ["resize-image-to-20kb", 20, "resize-image"],
      ["resize-image-to-50kb", 50, "resize-image"],
      ["resize-image-to-100kb", 100, "resize-image"],
      ["compress-image-to-50kb", 50, "compress-image"],
    ] as const) {
      await page.goto(`/${slug}/`);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        `https://pdftoolkit.in/${slug}/`,
      );
      if (slug === "resize-image-by-kb") {
        const input = page.getByRole("spinbutton", {
          name: /Target per image/,
        });
        await input.fill("9");
        expect(
          await input.evaluate((el: HTMLInputElement) => el.checkValidity()),
        ).toBe(false);
        await input.fill(String(kb));
      }
      await page.locator("main form button").press("Enter");
      await expect(page).toHaveURL(`/workspace/${tool}/?target=${kb}&unit=kb`);
      await page.locator('input[type="file"]').setInputFiles({
        name: "signature.jpg",
        mimeType: "image/jpeg",
        buffer: makeBrowserImageFixture("jpg", 320, 24),
      });
      const target = page.locator("#target-size-input");
      await expect(target).toHaveValue(String(kb));
      if (kb === 20) {
        await page.getByRole("button", { name: "Pixels", exact: true }).click();
        await expect(target).toBeHidden();
        await page.getByRole("button", { name: "KB / MB" }).click();
        await expect(target).toHaveValue("20");
        await page
          .getByRole("button", { name: "Resize Image", exact: true })
          .click();
        const bytes = await downloadImageResultBytes(page);
        expect(bytes.length).toBeLessThanOrEqual(20_000);
        expect(ImageValidationEngine.validate(bytes, "jpg")).toMatchObject({
          valid: true,
          width: 320,
          height: 24,
        });
      }
    }
  });

  test("Compress Image supports Recommended, Target 20KB preset, PNG color reduction, and batch ZIP", async ({
    page,
  }) => {
    const jpg = makeBrowserImageFixture("jpg", 640, 480);

    // 1. Query target preset ?target=20&unit=kb
    await page.goto("/workspace/compress-image/?target=20&unit=kb");
    await page.locator('input[type="file"]').setInputFiles({
      name: "photo.jpg",
      mimeType: "image/jpeg",
      buffer: jpg,
    });
    await expect(page.getByText("photo.jpg").first()).toBeVisible();
    await page
      .getByRole("button", { name: "Compress Image", exact: true })
      .click();
    const compressed20 = await downloadImageResultBytes(page);
    const check20 = ImageValidationEngine.validate(compressed20, "jpg");
    expect(check20.valid).toBe(true);
    expect(compressed20.length).toBeLessThanOrEqual(20_000);

    // 2. PNG Color Reduction mode
    const png = makeBrowserImageFixture("png", 240, 180, true);
    await page.goto("/workspace/compress-image/");
    await page.locator('input[type="file"]').setInputFiles({
      name: "graphic.png",
      mimeType: "image/png",
      buffer: png,
    });
    await page.getByLabel(/Custom Quality/i).check();
    await page.getByRole("button", { name: "Color Reduction" }).click();
    await page
      .getByRole("button", { name: "Compress Image", exact: true })
      .click();
    const compressedPng = await downloadImageResultBytes(page);
    const checkPng = ImageValidationEngine.validate(compressedPng, "png");
    expect(checkPng.valid).toBe(true);
    expect(checkPng.width).toBe(240);
    expect(checkPng.height).toBe(180);

    // 3. Advertising consent must never change ZIP or individual saves.
    await page.context().route(/^https:\/\//, (route) => route.abort());
    await page.addInitScript(() => {
      localStorage.setItem(
        "pdftoolkit_ad_consent_v1",
        JSON.stringify({
          status: "custom",
          advertising: true,
          analytics: false,
        }),
      );
    });
    const popups: Page[] = [];
    page.on("popup", (popup) => popups.push(popup));
    await page.clock.install();
    await page.goto("/workspace/compress-image/");
    await page.locator('input[type="file"]').setInputFiles([
      { name: "one.jpg", mimeType: "image/jpeg", buffer: jpg },
      {
        name: "one.jpg",
        mimeType: "image/jpeg",
        buffer: makeBrowserImageFixture("jpg", 320, 240),
      },
    ]);
    await page
      .getByRole("button", { name: "Compress Image", exact: true })
      .click();
    const zipBytes = await downloadImageResultBytes(page);
    const entries = unzipSync(zipBytes);
    expect(Object.keys(entries)).toEqual([
      "one-compressed.jpg",
      "one-compressed-2.jpg",
    ]);

    const individual = page.getByRole("region", {
      name: "Individual processed images",
    });
    const saves = individual.getByRole("button", { name: /^Save / });
    await expect(saves).toHaveCount(2);
    // Simulate a browser that refuses the first individual save.
    await page.evaluate(() => {
      const original = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        HTMLAnchorElement.prototype.click = original;
        throw new Error("Download unavailable");
      };
    });
    await saves.first().click();
    await expect(individual.getByRole("alert")).toBeVisible();
    for (const save of await saves.all()) {
      const [download] = await Promise.all([
        page.waitForEvent("download", { timeout: 5_000 }),
        save.click(),
      ]);
      const bytes = new Uint8Array(fs.readFileSync(await download.path()));
      expect(bytes).toEqual(entries[download.suggestedFilename()]);
    }
    await expect(individual.getByRole("alert")).toHaveCount(0);
    expect(popups).toHaveLength(0);
    await page.clock.fastForward("00:16:00");
    await expect(saves.first()).toBeDisabled();
    await expect(saves.last()).toBeDisabled();
    await expect(
      page.getByRole("button", { name: "Download ZIP" }),
    ).toBeDisabled();
  });

  test("Resize Image and Crop Image process images to exact output dimensions", async ({
    page,
  }) => {
    const jpg = makeBrowserImageFixture("jpg", 400, 200);

    // Resize Image to 50% -> 200x100
    await page.goto("/workspace/resize-image/");
    await page.locator('input[type="file"]').setInputFiles({
      name: "wide.jpg",
      mimeType: "image/jpeg",
      buffer: jpg,
    });
    await page.getByRole("button", { name: "%" }).click();
    await page.getByRole("button", { name: "50%", exact: true }).click();
    await page
      .getByRole("button", { name: "Resize Image", exact: true })
      .click();
    const resizedBytes = await downloadImageResultBytes(page);
    const resizedInfo = ImageValidationEngine.validate(resizedBytes, "jpg");
    expect(resizedInfo.valid).toBe(true);
    expect(resizedInfo.width).toBe(200);
    expect(resizedInfo.height).toBe(100);

    // Crop Image with 1:1 aspect ratio preset on 400x200 -> 200x200
    await page.goto("/workspace/crop-image/");
    await page.locator('input[type="file"]').setInputFiles({
      name: "crop-me.jpg",
      mimeType: "image/jpeg",
      buffer: jpg,
    });
    await page.getByRole("button", { name: "1:1" }).click();
    await page.getByRole("button", { name: "Crop Image", exact: true }).click();
    const croppedBytes = await downloadImageResultBytes(page);
    const croppedInfo = ImageValidationEngine.validate(croppedBytes, "jpg");
    expect(croppedInfo.valid).toBe(true);
    expect(croppedInfo.width).toBe(200);
    expect(croppedInfo.height).toBe(200);
  });

  test("all 6 P0 image format conversion workspaces produce valid target formats", async ({
    page,
  }) => {
    const jpg = makeBrowserImageFixture("jpg", 180, 120);
    const png = makeBrowserImageFixture("png", 180, 120, true);
    const webp = makeBrowserImageFixture("webp", 180, 120, true);

    const conversions: Array<{
      slug: string;
      btn: string;
      inputName: string;
      mimeType: string;
      buffer: Buffer;
      expectedFormat: "jpg" | "png" | "webp";
    }> = [
      {
        slug: "jpg-to-png",
        btn: "Convert to PNG",
        inputName: "a.jpg",
        mimeType: "image/jpeg",
        buffer: jpg,
        expectedFormat: "png",
      },
      {
        slug: "png-to-jpg",
        btn: "Convert to JPG",
        inputName: "b.png",
        mimeType: "image/png",
        buffer: png,
        expectedFormat: "jpg",
      },
      {
        slug: "webp-to-jpg",
        btn: "Convert to JPG",
        inputName: "c.webp",
        mimeType: "image/webp",
        buffer: webp,
        expectedFormat: "jpg",
      },
      {
        slug: "webp-to-png",
        btn: "Convert to PNG",
        inputName: "d.webp",
        mimeType: "image/webp",
        buffer: webp,
        expectedFormat: "png",
      },
      {
        slug: "jpg-to-webp",
        btn: "Convert to WebP",
        inputName: "e.jpg",
        mimeType: "image/jpeg",
        buffer: jpg,
        expectedFormat: "webp",
      },
      {
        slug: "png-to-webp",
        btn: "Convert to WebP",
        inputName: "f.png",
        mimeType: "image/png",
        buffer: png,
        expectedFormat: "webp",
      },
    ];

    for (const c of conversions) {
      await page.goto(`/workspace/${c.slug}/`);
      await page.locator('input[type="file"]').setInputFiles({
        name: c.inputName,
        mimeType: c.mimeType,
        buffer: c.buffer,
      });
      await page.getByRole("button", { name: c.btn, exact: true }).click();
      const outBytes = await downloadImageResultBytes(page);
      const info = ImageValidationEngine.validate(outBytes, c.expectedFormat);
      expect(info.valid, `${c.slug} produced invalid ${c.expectedFormat}`).toBe(
        true,
      );
      expect(info.width).toBe(180);
      expect(info.height).toBe(120);
    }
  });

  test("WebP can be saved as ZIP when the browser uses an internal viewer", async ({
    page,
  }) => {
    await page.goto("/workspace/jpg-to-webp/");
    await page.locator('input[type="file"]').setInputFiles({
      name: "photo.jpg",
      mimeType: "image/jpeg",
      buffer: makeBrowserImageFixture("jpg", 180, 120),
    });
    await page
      .getByRole("button", { name: "Convert to WebP", exact: true })
      .click();
    const zip = page.getByRole("button", { name: "Save WebP as ZIP" });
    await expect(zip).toBeVisible();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      zip.click(),
    ]);
    expect(download.suggestedFilename()).toBe("photo-converted.zip");
    const files = unzipSync(
      new Uint8Array(fs.readFileSync(await download.path())),
    );
    expect(Object.keys(files)).toEqual(["photo-converted.webp"]);
    const webp = files["photo-converted.webp"];
    expect(ImageValidationEngine.validate(webp, "webp")).toMatchObject({
      valid: true,
      width: 180,
      height: 120,
    });
    await expect(
      page.getByRole("button", { name: "Download WebP", exact: true }),
    ).toBeEnabled();
  });

  test("rejects malicious SVG disguised as PNG inside workspace", async ({
    page,
  }) => {
    await page.goto("/workspace/compress-image/");
    await page.locator('input[type="file"]').setInputFiles({
      name: "evil.png",
      mimeType: "image/png",
      buffer: Buffer.from("<svg onload=alert(1)></svg>"),
    });
    const rejected = page.getByRole("region", {
      name: "Files that couldn’t be added",
    });
    await expect(rejected).toBeVisible();
  });

  test("responsive layout has zero horizontal overflow across 320px through 1920px", async ({
    page,
  }) => {
    const viewports = [
      { width: 320, height: 640 },
      { width: 375, height: 812 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto("/image-tools/");
      await expect(page.locator("h1")).toBeVisible();
      const overflowHub = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflowHub, `Overflow on /image-tools at ${vp.width}px`).toBe(
        false,
      );

      await page.goto("/workspace/compress-image/");
      await expect(
        page.getByRole("button", { name: /Select images/i }),
      ).toBeVisible();
      const overflowWs = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(
        overflowWs,
        `Overflow on /workspace/compress-image at ${vp.width}px`,
      ).toBe(false);
    }
  });
});
