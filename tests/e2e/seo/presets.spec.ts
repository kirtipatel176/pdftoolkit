import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import { makeTextHeavyPdf } from "../../fixtures/pdf-fixtures";
import { ImageValidationEngine } from "../../../packages/validation-engine/src";
import {
  PRESET_CATALOG,
  presetHref,
} from "../../../packages/seo/src/preset-pages";
import {
  pixels,
  fileRange,
} from "../../../apps/web/src/components/studio/presets";

test.describe.configure({ mode: "parallel" });
async function image(page: Page) {
  const data = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 720;
    c.height = 540;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#21344a";
    for (let i = 0; i < 125; i++) {
      ctx.beginPath();
      ctx.moveTo(36, 260);
      ctx.lineTo(i * 5 + 30, 45 + (i % 12) * 38);
      ctx.stroke();
    }
    return c.toDataURL("image/jpeg", 0.93).split(",")[1]!;
  });
  return {
    name: "scan.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(data, "base64"),
  };
}
async function download(page: Page, format: string) {
  const action = page.getByRole("button", {
    name: "Download " + format,
    exact: true,
  });
  await expect(action).toBeEnabled({ timeout: 12000 });
  const [dl] = await Promise.all([
    page.waitForEvent("download"),
    action.click(),
  ]);
  expect(dl.suggestedFilename().toLowerCase()).toMatch(
    new RegExp("[.]" + format.toLowerCase() + "$"),
  );
  return readFile(await dl.path());
}
async function fits(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
}
test("only canonical approved targets are discoverable and unknown sizes are 404", async ({
  request,
}) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const parents = new Map<string, string>();
  for (const p of PRESET_CATALOG) {
    const path = "/" + p.slug + "/";
    expect(
      sitemap.includes("<loc>https://pdftoolkit.in" + path + "</loc>"),
      path,
    ).toBe(p.indexable);
    if (!parents.has(p.toolId))
      parents.set(
        p.toolId,
        await (await request.get("/" + p.toolId + "/")).text(),
      );
    expect(
      parents
        .get(p.toolId)
        ?.includes('href="' + presetHref(p).replaceAll("&", "&amp;") + '"'),
      p.slug,
    ).toBe(true);
    if (!p.standalone)
      expect((await request.get(path)).status(), path).toBe(404);
  }
  expect((await request.get("/resize-image-to-98765x23456/")).status()).toBe(
    404,
  );
});
for (const p of PRESET_CATALOG) {
  test("preset " + p.slug, async ({ page }) => {
    page.setDefaultTimeout(7500);
    const requests: string[] = [];
    page.on("request", (r) => {
      if (!["GET", "HEAD"].includes(r.method()) || /^https:/.test(r.url()))
        requests.push(r.url());
    });
    await page.route(/^https:/, (r) => r.abort());
    const path = presetHref(p);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    expect(response?.headers()["content-security-policy"]).toContain(
      "script-src-elem",
    );
    if (p.standalone) {
      await expect(page).toHaveTitle(p.title);
      await expect(page.locator("h1")).toHaveText(p.h1);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        p.description,
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        p.canonicalUrl,
      );
      expect(
        (
          await page.locator('meta[name="robots"]').getAttribute("content")
        )?.includes("noindex"),
      ).toBe(!p.indexable);
    }
    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({ width, height: 850 });
      await fits(page);
    }
    await page.setViewportSize({ width: 360, height: 800 });
    const pdf = p.group === "pdf";
    const studio = ["exam", "photo", "signature"].includes(p.group);
    const file = pdf
      ? {
          name: "document.pdf",
          mimeType: "application/pdf",
          buffer: Buffer.from(await makeTextHeavyPdf(2)),
        }
      : await image(page);
    const input = page.locator('input[type="file"]').first();
    if (p.notice)
      await expect(page.getByLabel("Application and year")).toHaveValue(
        p.notice.name,
      );
    await input.setInputFiles(file);
    if (studio) {
      const check = async () => {
        if (p.width) {
          await expect(
            page.getByLabel("Width (" + p.unit + ")", { exact: true }),
          ).toHaveValue(String(p.width));
          await expect(
            page.getByLabel("Height (" + p.unit + ")", { exact: true }),
          ).toHaveValue(String(p.height));
        }
        if (!p.notice?.photo?.kb && !p.notice?.signature?.kb) {
          await expect(page.getByLabel("Max KB")).toHaveValue(
            String(p.maxKB ?? 0),
          );
          await expect(page.getByLabel("Min KB")).toHaveValue(
            String(p.minKB ?? 0),
          );
        }
      };
      await check();
      await page.getByRole("button", { name: "Reset settings" }).click();
      await check();
      await fits(page);
      await page.locator(".studio button[type=submit]").click();
      const bytes = await download(page, "JPG");
      const result = ImageValidationEngine.validate(bytes, "jpg");
      expect(result.valid).toBe(true);
      if (p.width && p.height && p.unit) {
        expect(result.width).toBe(pixels(p.width, p.unit, p.dpi!));
        expect(result.height).toBe(pixels(p.height, p.unit, p.dpi!));
      }
      const issue = fileRange(bytes.length, p.minKB ?? 0, p.maxKB ?? 0);
      await expect(
        page.getByRole("region", { name: "Result" }).locator("h2"),
      ).toHaveText(issue ? "Check the file size" : "Your file is ready");
      if (issue) await expect(page.getByText(issue)).toBeVisible();
      if (p.notice?.photo && p.notice.signature) {
        await page
          .getByRole("button", { name: "Signature", exact: true })
          .click();
        const rule = p.notice.signature;
        await input.setInputFiles(file);
        await page.locator(".studio button[type=submit]").click();
        const sig = await download(page, "JPG");
        expect(ImageValidationEngine.validate(sig, "jpg")).toMatchObject({
          valid: true,
          width: pixels(rule.size[0], rule.unit, 300),
          height: pixels(rule.size[1], rule.unit, 300),
        });
        const warning = fileRange(sig.length, rule.kb![0], rule.kb![1]);
        if (warning) await expect(page.getByText(warning)).toBeVisible();
      }
    } else {
      const check = async () => {
        if (p.maxKB) {
          const value = await page.locator("#target-size-input").inputValue();
          const unit = await page.getByLabel("Target size unit").inputValue();
          expect(Number(value) * (unit === "MB" ? 1000 : 1)).toBe(p.maxKB);
        } else {
          await expect(page.locator("#resize-width")).toHaveValue(
            String(p.width),
          );
          await expect(page.locator("#resize-height")).toHaveValue(
            String(p.height),
          );
        }
      };
      await check();
      await fits(page);
      const action = pdf
        ? "Compress PDF"
        : p.group === "dimensions"
          ? "Resize Image"
          : "Compress Image";
      await page
        .getByRole("button", { name: action, exact: true })
        .filter({ visible: true })
        .first()
        .click();
      const bytes = await download(page, pdf ? "PDF" : "JPG");
      if (pdf) expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
      else {
        const result = ImageValidationEngine.validate(bytes, "jpg");
        expect(result.valid).toBe(true);
        if (p.width)
          expect(result).toMatchObject({ width: p.width, height: p.height });
      }
      if (p.maxKB && bytes.length > p.maxKB * 1000)
        await expect(
          page.getByText(/could not be reached|target.*not met/i).first(),
        ).toBeVisible();
      await page.getByRole("button", { name: "Start again" }).click();
      await input.setInputFiles(file);
      await check();
    }
    await fits(page);
    expect(requests).toEqual([]);
  });
}
test("search, application links and browser history reset the selected notice", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Search PDF and image tools").click();
  await page.locator("#header-tool-search").fill("SSC");
  await page
    .locator("#tool-navigation-dialog")
    .getByRole("link", { name: /SSC CGL/ })
    .click();
  await expect(page.getByLabel("Application and year")).toHaveValue(
    "SSC CGL 2026",
  );
  await page
    .locator('a[href="/gate-photo-signature-resizer/"]')
    .first()
    .click();
  await expect(page.getByLabel("Application and year")).toHaveValue(
    "GATE 2027",
  );
  await page.goBack();
  await expect(page.getByLabel("Application and year")).toHaveValue(
    "SSC CGL 2026",
  );
});

test("a range miss is reported using the encoded bytes without padding", async ({
  page,
}) => {
  await page.goto("/signature-resize-10-to-20kb/");
  const tiny = await page.evaluate(
    () => document.createElement("canvas").toDataURL().split(",")[1]!,
  );
  await page
    .locator("input[type=file]")
    .first()
    .setInputFiles({
      name: "blank.png",
      mimeType: "image/png",
      buffer: Buffer.from(tiny, "base64"),
    });
  await page.locator(".studio button[type=submit]").click();
  await expect(page.getByRole("region", { name: "Result" })).toContainText(
    "smaller than",
  );
  expect((await download(page, "JPG")).length).toBeLessThan(10000);
});
