import { makeTextHeavyPdf } from "../../fixtures/pdf-fixtures";
import { test, expect } from "@playwright/test";

const DISABLED_ROUTES = [
  "/heic-to-jpg/",
  "/workspace/heic-to-jpg/",
  "/remove-background/",
  "/image-to-text/",
  "/application-tools/",
  "/passport-photo-maker/",
];

const ENABLED_CATEGORY_ROUTES = [
  "/tools/",
  "/pdf-tools/",
  "/image-tools/",
  "/organize-pdf-tools/",
  "/compress-pdf-tools/",
  "/convert-pdf/",
  "/pdf-security/",
];

const LEGAL_AND_INFO_ROUTES = [
  "/about/",
  "/contact/",
  "/privacy-policy/",
  "/terms/",
  "/cookie-policy/",
  "/security/",
  "/faq/",
];

test.describe("Phase 5/6 Regression: Route Gating, Search & SEO", () => {
  test("disabled P1/P2 image and application routes return HTTP 404", async ({
    request,
  }) => {
    for (const route of DISABLED_ROUTES) {
      const res = await request.get(route);
      expect(res.status(), `Expected 404 for ${route}`).toBe(404);
    }
  });

  test("legacy category URLs redirect to the current PDF categories", async ({
    request,
  }) => {
    for (const [legacy, current] of [
      ["/compression-tools", "/compress-pdf-tools/"],
      ["/conversion-tools", "/convert-pdf/"],
    ] as const) {
      for (const source of [legacy, `${legacy}/`]) {
        const response = await request.get(source, { maxRedirects: 0 });
        expect(response.status()).toBe(301);
        expect(response.headers().location).toBe(current);
      }
      expect((await request.get(current, { maxRedirects: 0 })).status()).toBe(
        200,
      );
    }
  });

  test("enabled category and legal/informational routes return HTTP 200 with canonical URLs", async ({
    page,
  }) => {
    for (const route of [
      ...ENABLED_CATEGORY_ROUTES,
      ...LEGAL_AND_INFO_ROUTES,
    ]) {
      const res = await page.goto(route);
      expect(res?.status(), `Expected 200 for ${route}`).toBe(200);
      await expect(page.locator("h1")).toBeVisible();
      const canonical = await page
        .locator("link[rel='canonical']")
        .getAttribute("href");
      expect(canonical).toContain("https://pdftoolkit.in");
    }
  });

  test("homepage, navigation, universal search, and footer expose enabled PDF and image tools only", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText(
      "Free Online PDF and Image Tools",
    );

    const headerText = await page.locator("header").innerText();
    expect(headerText).toContain("PDF TOOLS");
    expect(headerText).toContain("IMAGE TOOLS");
    expect(headerText).not.toContain("Application");

    const footerText = await page.locator("footer").innerText();
    expect(footerText).toContain("All Image Tools (21)");
    expect(footerText).not.toContain("Application Tools");

    const searchInput = page.locator("#universal-tool-search");
    await searchInput.fill("heic");
    await expect(page.getByText("Matching Tools (0)")).toBeVisible();

    await searchInput.fill("compress pdf to 200 kb");
    await expect(
      page.getByRole("link", { name: /Open Compress PDF with 200 KB target/i }),
    ).toBeVisible();

    await page.getByRole("heading", { level: 1 }).click();
    await expect(searchInput).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("/");
    await expect(searchInput).toBeFocused();
    await expect(searchInput).toHaveAttribute("aria-expanded", "true");
  });

  test("sitemap.xml contains only enabled PDF, P0 image, category, and legal routes", async ({
    request,
  }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.status()).toBe(200);
    const xml = await res.text();
    expect(xml).toContain("https://pdftoolkit.in/merge-pdf/");
    expect(xml).toContain("https://pdftoolkit.in/protect-pdf/");
    expect(xml).toContain("https://pdftoolkit.in/image-tools/");
    expect(xml).toContain("https://pdftoolkit.in/compress-image/");
    expect(xml).toContain("https://pdftoolkit.in/resize-image/");
    expect(xml).toContain("https://pdftoolkit.in/crop-image/");
    expect(xml).toContain("https://pdftoolkit.in/jpg-to-png/");
    expect(xml).toContain("https://pdftoolkit.in/privacy-policy/");
    expect(xml).not.toContain("/heic-to-jpg");
    expect(xml).not.toContain("/remove-background");
    expect(xml).not.toContain("/application-tools");
    expect(xml).not.toContain("/workspace/");
  });

  test("Compress PDF honors validated ?target=200&unit=kb query parameters", async ({
    page,
  }) => {
    await page.goto("/compress-pdf/?target=200&unit=kb");
    await expect(
      page.getByRole("link", { name: "Select PDF files" }),
    ).toHaveAttribute("href", "/workspace/compress-pdf/?target=200&unit=kb");

    await page.goto("/workspace/compress-pdf/?target=200&unit=kb");
    await page.locator('input[type="file"]').setInputFiles({
      name: "preset.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(await makeTextHeavyPdf(1)),
    });
    await expect(page.getByLabel(/Custom Target Size/i)).toBeChecked();
  });
});
