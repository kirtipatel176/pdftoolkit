import { devices, expect, test } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { readFile } from "node:fs/promises";

const device =
  process.env.E2E_BROWSER === "webkit"
    ? devices["iPhone 15"]
    : devices["Pixel 7"];
const { defaultBrowserType: _deviceBrowser, ...mobileOptions } = device;
test.use({ ...mobileOptions, isMobile: process.env.E2E_BROWSER !== "firefox" });

async function sample(name: string, width: number) {
  const pdf = await PDFDocument.create();
  pdf.addPage([width, 400]);
  return {
    name,
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  };
}

test("mobile Merge PDF chooses files, reorders, removes, names, downloads and starts again", async ({
  page,
  context,
  browserName,
}) => {
  await page.goto("/merge-pdf/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Merge PDF Files Online Free" }),
  ).toBeVisible();
  const launch = page.getByRole("link", { name: "Select PDF files" });
  await expect(launch).toBeInViewport();
  await launch.tap();

  const pick = page
    .locator("button")
    .and(page.getByRole("button", { name: "Select PDF files", exact: true }));
  await expect(pick).toBeInViewport();
  const chooser = page.waitForEvent("filechooser");
  await pick.tap();
  await (
    await chooser
  ).setFiles([await sample("first.pdf", 250), await sample("second.pdf", 350)]);

  const list = page.getByRole("list", { name: "Reorderable file list" });
  if (browserName === "chromium") {
    const rows = list.getByRole("listitem");
    const handle = rows.first().locator(".touch-none");
    const from = (await handle.boundingBox())!;
    const to = (await rows.nth(1).boundingBox())!;
    const cdp = await context.newCDPSession(page);
    const point = { x: from.x + from.width / 2, y: from.y + from.height / 2 };
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [point],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ ...point, y: to.y + to.height / 2 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect(rows.first()).toContainText("second.pdf");
    // A CDP touch drag can leave Chromium's emulated touch sequence active on
    // Linux runners. Use the button's click action after the drag so the test
    // verifies the reorder control without sending a second synthetic touch.
    const moveSecondDown = page.getByRole("button", {
      name: "Move second.pdf down",
    });
    await expect(moveSecondDown).toBeEnabled();
    await moveSecondDown.click();
    await expect(rows.first()).toContainText("first.pdf");
  }

  await page.getByRole("button", { name: "Move second.pdf up" }).click();
  await expect(list.getByRole("listitem").first()).toContainText("second.pdf");

  const addMore = page.waitForEvent("filechooser");
  const addMoreButton = page
    .locator("button")
    .and(page.getByRole("button", { name: "Add more files" }));
  await expect(addMoreButton).toBeVisible();
  // The preceding CDP touch sequence can suppress a subsequent synthetic tap
  // on Chromium/Linux. A normal user-activated click reliably opens the picker.
  await addMoreButton.click();
  await (await addMore).setFiles(await sample("extra.pdf", 450));
  await expect(
    page.getByRole("heading", { name: "Arrange files (3)" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Remove extra.pdf" }).click();
  await expect(
    page.getByRole("heading", { name: "Arrange files (2)" }),
  ).toBeVisible();

  await page.getByLabel("Name your file (optional)").fill("ordered");
  await page.getByLabel("Name your file (optional)").blur();
  await page.getByRole("button", { name: "Merge PDF", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Your PDF is ready!" }),
  ).toBeVisible();

  for (let attempt = 0; attempt < 2; attempt++) {
    const downloaded = page.waitForEvent("download");
    const downloadButton = page.getByRole("button", {
      name: "Download PDF",
      exact: true,
    });
    await expect(downloadButton).toBeInViewport();
    await downloadButton.click();
    const file = await downloaded;
    expect(file.suggestedFilename()).toBe("ordered.pdf");
    const pdf = await PDFDocument.load(await readFile((await file.path())!));
    expect(pdf.getPages().map((p) => p.getWidth())).toEqual([350, 250]);
  }

  await page.getByRole("button", { name: "Merge another PDF" }).click();
  await expect(pick).toBeVisible();
});

test("mobile menu and search can reach a tool without scrolling the background", async ({
  page,
}) => {
  await page.goto("/merge-pdf/");
  await page.getByRole("button", { name: "Open menu" }).tap();
  const menu = page.getByRole("dialog", { name: "PDF & Image tools" });
  await expect(menu).toBeVisible();
  await expect(
    menu.getByRole("heading", { name: "Popular Tools" }),
  ).toBeVisible();
  expect(
    await page
      .locator("html")
      .evaluate((element) => getComputedStyle(element).overflow),
  ).toBe("hidden");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();

  await page.getByRole("button", { name: "Search PDF and image tools" }).tap();
  const search = page.getByRole("dialog", { name: "Search all tools" });
  await expect(search.getByRole("searchbox")).toBeFocused();
  await search.getByRole("searchbox").fill("rotate");
  await search.getByRole("link", { name: "Rotate PDF" }).tap();
  await expect(page).toHaveURL(/\/rotate-pdf\/$/);
  await expect(search).toBeHidden();
});

test("cancels an in-flight compression job and keeps the input available", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "The test holds a Chromium worker request",
  );
  let releaseWasm!: () => void;
  const waiting = new Promise<void>((resolve) => {
    releaseWasm = resolve;
  });
  await page.context().route("**/wasm/qpdf.wasm", async (route) => {
    await waiting;
    await route.continue().catch(() => {});
  });
  try {
    await page.goto("/workspace/compress-pdf/");
    await page
      .locator('input[type="file"]')
      .setInputFiles(await sample("cancel.pdf", 400));
    await page.getByRole("button", { name: "Compress PDF", exact: true }).tap();
    await page.getByRole("button", { name: "Cancel Processing" }).tap();
    const dialog = page.getByRole("dialog", { name: "Cancel processing?" });
    await dialog.getByRole("button", { name: "Cancel Processing" }).tap();
    await expect(page.getByRole("heading", { name: "Processing cancelled" })).toBeVisible();
    await expect(page.getByText("cancel.pdf", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Compress PDF", exact: true }),
    ).toBeEnabled();
  } finally {
    releaseWasm();
    await page.context().unroute("**/wasm/qpdf.wasm");
  }
});
