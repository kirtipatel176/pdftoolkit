import { defineConfig } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const cachedExecutable = path.join(
  os.homedir(),
  "Library/Caches/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-mac-arm64/chrome-headless-shell"
);

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45_000,
  retries: 0,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4173",
    headless: true,
    acceptDownloads: true,
    launchOptions: {
      ...(fs.existsSync(cachedExecutable) ? { executablePath: cachedExecutable } : {}),
      args: ["--no-sandbox"],
    },
  },
  webServer: {
    command: "node tests/e2e/pdf/static-server.mjs",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: true,
    timeout: 15_000,
  },
});
