import { test, expect } from "@playwright/test";
import { makeTextHeavyPdf } from "../../fixtures/pdf-fixtures";

const ADSTERRA_HOSTS = ["bauval.org", "abscloud.org", "araplhn.org"];

test.describe("Adsterra Integration, Workspace Isolation & Responsive Guards", () => {
  test("never loads Adsterra scripts on homepage, tool pages, or secure workspaces while ads are disabled", async ({
    page,
  }) => {
    test.skip(process.env.E2E_LIVE_ADS === "true", "Requires the ads-disabled build");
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

test.describe("Configured advertising", () => {
  test.skip(process.env.E2E_LIVE_ADS !== "true", "Requires the ads-enabled build");

  test.use({ timezoneId: "Asia/Kolkata" });
  test.beforeEach(async ({ context }) => {
    await context.route("https://www.googletagmanager.com/**", (route) =>
      route.fulfill({ contentType: "application/javascript", body: "" })
    );
    await context.route("https://bauval.org/22/**", (route) =>
      route.fulfill({
        contentType: "application/javascript",
        body: 'document.write("<div>Test display banner</div>");',
      })
    );
    await context.route("https://bauval.org/21/**", (route) =>
      route.fulfill({
        contentType: "application/javascript",
        body: 'document.currentScript.parentElement.append("Test native banner");',
      })
    );
    await context.route("https://araplhn.org/**", (route) =>
      route.fulfill({ contentType: "text/html", body: "<h1>Test advertiser</h1>" })
    );
  });

  test("shows the direct sponsor before consent and real-format placements after consent", async ({ page }) => {
    const thirdPartyRequests: string[] = [];
    page.on("request", (request) => {
      if (ADSTERRA_HOSTS.includes(new URL(request.url()).hostname)) {
        thirdPartyRequests.push(request.url());
      }
    });
    await page.setViewportSize({ width: 700, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("link", { name: /Test sponsor/ })).toBeAttached();
    await page.getByRole("button", { name: "Reject Optional" }).click();
    await expect(page.getByRole("link", { name: /Test sponsor/ })).toBeAttached();
    expect(thirdPartyRequests).toEqual([]);

    await page.evaluate(() => localStorage.removeItem("pdftoolkit_ad_consent_v1"));
    await page.reload();
    await page.getByRole("button", { name: "Accept All" }).click();
    const top = page.locator('[data-ad-placement="HOME_TOP"]');
    await expect(top).toHaveCount(0);
    await page.setViewportSize({ width: 800, height: 900 });
    await expect(top.frameLocator("iframe").getByText("Test display banner")).toBeVisible();
    await expect(top).toHaveAttribute("data-ad-lifecycle", "DISPLAYED");
    const homeContent = page.locator('[data-ad-placement="HOME_CONTENT"]');
    await homeContent.scrollIntoViewIfNeeded();
    await expect(homeContent.getByText("Test native banner")).toBeVisible();

    await page.locator('a[href="/merge-pdf/"]:visible').first().click();
    await expect(page).toHaveURL(/\/merge-pdf\/$/);
    await expect(page.getByRole("link", { name: "Select PDF files" })).toBeInViewport();
    await expect(page.locator('[data-ad-placement="TOOL_TOP"]')).toHaveCount(0);
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(page.locator('[data-ad-placement="TOOL_TOP"]').frameLocator("iframe").getByText("Test display banner")).toBeVisible();
    const toolContent = page.locator('[data-ad-placement="TOOL_CONTENT"]');
    await toolContent.scrollIntoViewIfNeeded();
    await expect(toolContent.getByText("Test native banner")).toBeVisible();
    await expect(page.locator("[data-ad-placement]")).toHaveCount(2);

    await page.goto("/tools/");
    await expect(page.locator('[data-ad-placement="TOOL_TOP"]').frameLocator("iframe").getByText("Test display banner")).toBeVisible();
  });

  test("collapses an empty leaderboard response and keeps the lower ad available", async ({ page }) => {
    await page.route("https://bauval.org/22/**", (route) =>
      route.fulfill({ contentType: "application/javascript", body: "" })
    );
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/merge-pdf/");
    await page.getByRole("button", { name: "Accept All" }).click();
    const leaderboard = page.locator('[data-ad-placement="TOOL_TOP"]');
    await expect(leaderboard.locator("iframe")).toBeVisible();
    await expect(leaderboard).toHaveCount(0, { timeout: 8000 });

    const toolContent = page.locator('[data-ad-placement="TOOL_CONTENT"]');
    await toolContent.scrollIntoViewIfNeeded();
    await expect(toolContent.getByText("Test native banner")).toBeVisible();
  });

  test("keeps configured analytics consent and verification metadata", async ({ page }) => {
    test.skip(process.env.E2E_VERIFY_ANALYTICS !== "true", "Requires test GA4 and GSC settings");
    const analytics = page.locator("#google-analytics-gtag");
    await page.goto("/merge-pdf/");
    await expect(page.locator('meta[name="google-site-verification"]')).toHaveAttribute(
      "content", "pdftoolkit-test-verification"
    );
    await expect(analytics).toHaveCount(0);
    await page.getByRole("button", { name: "Accept All" }).click();
    await expect(analytics).toHaveAttribute("src", /G-PDFTOOLTEST$/);
    await page.getByRole("link", { name: "Select PDF files" }).click();
    await expect(analytics).toHaveCount(0);
  });

  for (const mode of ["sponsor", "blocked"] as const) {
    test(`keeps the PDF ready in ${mode} mode`, async ({ page }) => {
      if (mode === "blocked") {
        await page.addInitScript(() => { window.open = () => null; });
      }
      await page.goto("/");
      await page.getByRole("button", { name: "Accept All" }).click();
      await page.goto("/workspace/merge-pdf/");
      await expect(page.locator("[data-ad-placement]")).toHaveCount(0);

      const pdf = await makeTextHeavyPdf(1);
      await page.locator('input[type="file"]').setInputFiles(
        ["one.pdf", "two.pdf"].map((name) => ({
          name,
          mimeType: "application/pdf",
          buffer: Buffer.from(pdf),
        }))
      );
      await page.getByRole("button", { name: "Merge PDF", exact: true }).click();
      const result = page.getByRole("region", { name: "Processing result" });
      const primary = result.getByRole("button", { name: "Download PDF", exact: true });
      await expect(result.getByRole("button", { name: "Download directly" })).toHaveCount(0);
      const popups: string[] = [];
      page.on("popup", (popup) => popups.push(popup.url()));

      if (mode === "sponsor") {
        const sponsorTab = page.waitForEvent("popup");
        await primary.click();
        const sponsor = await sponsorTab;
        await expect(sponsor.getByRole("heading", { name: "Test advertiser" })).toBeVisible();
        await sponsor.close();
        await expect(page).toHaveURL(/\/workspace\/merge-pdf\/$/);
        await expect(result.getByText("Click the button again to save your file.")).toBeVisible();
      } else if (mode === "blocked") {
        await primary.click();
      }

      for (const button of [primary, primary]) {
        const download = page.waitForEvent("download", { timeout: 10_000 });
        await button.click();
        expect((await download).suggestedFilename()).toBe("merged-document.pdf");
      }
      expect(popups).toHaveLength(mode === "sponsor" ? 1 : 0);

      await result.getByRole("button", { name: "Merge another PDF" }).click();
      await expect(result).toHaveCount(0);
      if (mode === "sponsor") {
        await page.locator('input[type="file"]').setInputFiles(
          ["three.pdf", "four.pdf"].map((name) => ({
            name,
            mimeType: "application/pdf",
            buffer: Buffer.from(pdf),
          }))
        );
        await page.getByRole("button", { name: "Merge PDF", exact: true }).click();
        await expect(
          result.getByText("The first click opens a sponsor in a new tab. Click again to save your file.")
        ).toBeVisible();
      }
    });
  }

  test("retains the configured download consent prompt before Smartlink and PDF download", async ({ page }) => {
    await page.goto("/workspace/merge-pdf/");
    const pdf = Buffer.from(await makeTextHeavyPdf(1));
    await page.locator('input[type="file"]').setInputFiles(
      ["first.pdf", "second.pdf"].map((name) => ({
        name, mimeType: "application/pdf", buffer: pdf,
      }))
    );
    await page.getByRole("button", { name: "Merge PDF", exact: true }).click();
    const downloadButton = page.getByRole("button", { name: "Download PDF", exact: true });
    await downloadButton.click();
    const prompt = page.getByRole("complementary", { name: "Advertisement privacy consent" });
    await expect(prompt).toBeVisible();
    await prompt.getByRole("button", { name: "Accept All" }).click();

    const sponsorTab = page.waitForEvent("popup");
    await downloadButton.click();
    const sponsor = await sponsorTab;
    await expect(sponsor.getByRole("heading", { name: "Test advertiser" })).toBeVisible();
    await sponsor.close();

    const download = page.waitForEvent("download");
    await downloadButton.click();
    expect((await download).suggestedFilename()).toBe("merged-document.pdf");
  });
});
