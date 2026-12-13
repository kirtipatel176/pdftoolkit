import { defineConfig, devices } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const cachedExecutable = path.join(
  os.homedir(),
  "Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell"
);
const systemChromeExecutable =
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const resolvedChromiumExecutable = fs.existsSync(cachedExecutable)
  ? cachedExecutable
  : fs.existsSync(systemChromeExecutable)
    ? systemChromeExecutable
    : undefined;

const browserName = process.env.E2E_BROWSER === "webkit" ? "webkit"
  : process.env.E2E_BROWSER === "firefox" ? "firefox" : "chromium";

const mobileDevice = process.env.E2E_DEVICE === "tablet"
  ? devices["iPad (gen 7)"]
  : process.env.E2E_DEVICE === "mobile"
    ? devices[browserName === "webkit" ? "iPhone 15" : "Pixel 7"]
    : undefined;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45_000,
  retries: 0,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4173",
    headless: true,
    browserName,
    ...(mobileDevice ? {
      viewport: mobileDevice.viewport,
      deviceScaleFactor: mobileDevice.deviceScaleFactor,
      hasTouch: true,
      isMobile: browserName !== "firefox",
      userAgent: mobileDevice.userAgent,
    } : {}),
    acceptDownloads: true,
    launchOptions: browserName === "chromium" ? {
      ...(resolvedChromiumExecutable ? { executablePath: resolvedChromiumExecutable } : {}),
      args: ["--no-sandbox"],
    } : undefined,
  },
  webServer: {
    command: "node tests/e2e/pdf/static-server.mjs",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: true,
    timeout: 15_000,
  },
});
