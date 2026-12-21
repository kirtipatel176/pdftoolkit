import { test, expect } from "@playwright/test";
import { STUDIO_TOOLS } from "../../../packages/tool-registry/src/studio";
test("Historical specifications are reference only", async ({ page }) => {
  await page.goto("/workspace/exam-photo-signature-resizer/");
  await page.getByLabel("Find an application").fill("IBPS PO");
  await expect(
    page.getByText(/Historical notice. Use custom settings/),
  ).toBeVisible();
  await expect(page.getByLabel("Max KB")).toHaveValue("0");
});
test("Reset settings restores the selected tool without discarding input", async ({
  page,
}) => {
  await page.goto("/workspace/signature-resizer/");
  const src = await page.evaluate(
    () => document.createElement("canvas").toDataURL().split(",")[1]!,
  );
  await page
    .locator(".upload input")
    .first()
    .setInputFiles({
      name: "a.png",
      mimeType: "image/png",
      buffer: Buffer.from(src, "base64"),
    });
  await page.getByLabel("Max KB").fill("20");
  const reset = page.getByRole("button", { name: "Reset settings" });
  await expect(reset).toBeVisible();
  await reset.press("Enter");
  await expect(page.getByLabel("Max KB")).toHaveValue("0");
  await expect(page.locator(".fileInfo")).toBeVisible();
});

const widths = [320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1440, 1920];
for (const { id } of STUDIO_TOOLS)
  test(
    "Validation, recovery and responsive controls " + id,
    async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route(/^https:\/\//, (r) => r.abort());
      await page.goto("/workspace/" + id + "/");
      const input = page.locator(".upload input").first();
      const pdf =
        id === "pdf-page-counter" ||
        (id.endsWith("-pdf") && id !== "image-to-pdf");
      const ext = pdf ? "pdf" : "png";
      const alert = page.locator("main .problem[role=alert]");
      for (const [name, buffer] of [
        ["wrong.txt", Buffer.from("unsupported")],
        ["empty." + ext, Buffer.alloc(0)],
        [
          "broken." + ext,
          pdf
            ? Buffer.from("%PDF-1.7\ntruncated")
            : Buffer.from("89504e470d0a1a0a0000000d49484452", "hex"),
        ],
      ] as const) {
        await input.setInputFiles({
          name,
          mimeType: "application/octet-stream",
          buffer,
        });
        await expect(alert).toContainText(name);
        await expect(page.locator(".fileInfo")).toHaveCount(0);
      }
      let buffer: Buffer;
      if (pdf) {
        const { PDFDocument } = await import("pdf-lib");
        const doc = await PDFDocument.create();
        doc
          .addPage()
          .drawText(
            "JavaScript /JS, Python, HTML, CSS, Java, /OpenAction, https://example.org",
          );
        buffer = Buffer.from(await doc.save({ useObjectStreams: false }));
      } else {
        buffer = Buffer.from(
          await page.evaluate(
            () => document.createElement("canvas").toDataURL().split(",")[1]!,
          ),
          "base64",
        );
      }
      await input.setInputFiles({
        name: "private." + ext,
        mimeType: pdf ? "application/pdf" : "image/png",
        buffer,
      });
      await expect(page.locator(".fileInfo")).toBeVisible();
      await expect(alert).toHaveCount(0);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 850 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          id + " at " + width,
        ).toBeLessThanOrEqual(width);
      }
      await page.reload();
      await expect(input).toBeAttached();
      await expect(page.locator(".fileInfo")).toHaveCount(0);
      expect(await input.inputValue()).toBe("");
      expect(errors).toEqual([]);
    },
  );

test("file selection waits for workspace hydration even on a slow connection", async ({
  page,
  request,
}) => {
  for (const path of [
    "/workspace/resize-image/?target=75&unit=kb",
    "/workspace/merge-pdf/",
    "/workspace/compress-pdf/?target=100&unit=kb",
  ]) {
    const html = await (await request.get(path)).text();
    expect(/<input[^>]*type="file"/i.test(html), path).toBe(false);
    await page.goto(path);
    await expect(page.locator("input[type=file]").first()).toBeAttached();
  }
});
