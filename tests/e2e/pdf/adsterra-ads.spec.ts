import { test, expect } from "@playwright/test";

const ADSTERRA_HOSTS = ["bauval.org", "abscloud.org", "araplhn.org"];

test.describe("Adsterra Integration, Workspace Isolation & Responsive Guards", () => {
  test("never loads Adsterra scripts on homepage, tool pages, or secure workspaces while ads are disabled", async ({
    page,
  }) => {
    const requestedUrls: string[] = [];
    page.on("request", (req) => requestedUrls.push(req.url()));

    await page.goto("/");
    await page.goto("/merge-pdf/");
    await page.goto("/workspace/merge-pdf/");

    const matchedAdsterra = requestedUrls.filter((u) =>
      ADSTERRA_HOSTS.some((h) => u.includes(h))
    );
    expect(matchedAdsterra).toEqual([]);

    await expect(page.locator("[data-ad-placement]")).toHaveCount(0);
  });

  test("preserves zero horizontal overflow on public pages with ad placements across 320..1920px", async ({
    page,
  }) => {
    const widths = [320, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920];
    for (const route of ["/", "/compress-pdf/"]) {
      await page.goto(route);
      for (const w of widths) {
        await page.setViewportSize({ width: w, height: 900 });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(overflow, `Overflow at ${route} width ${w}px`).toBe(false);
      }
    }
  });
});
