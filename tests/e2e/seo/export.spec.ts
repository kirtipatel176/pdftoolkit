import { PRESET_PAGES } from "../../../packages/seo/src/preset-pages";
import { readdirSync } from "node:fs";
import { test, expect } from "@playwright/test";
import {
  getEnabledTools,
  STUDIO_TOOLS,
} from "../../../packages/tool-registry/src";
test.use({ javaScriptEnabled: false });
test("static public crawl, structured data and private workspaces", async ({
  page,
  request,
}) => {
  test.setTimeout(180000);
  const origin = "https://pdftoolkit.in";
  const read = async (path: string) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(200);
    const body = await response.text();
    await response.dispose();
    return body;
  };
  const robots = await read("/robots.txt");
  expect(robots).toContain("Sitemap: " + origin + "/sitemap.xml");
  const rules = robots
    .split(/\n\s*\n/)
    .filter((s) => /^User-agent:\s*(\*|googlebot)\s*$/im.test(s))
    .join("\n");
  expect(rules).toMatch(/Disallow:\s*\/workspace\//i);
  const urls = Array.from(
    (await read("/sitemap.xml")).matchAll(/<loc>([^<]+)<\/loc>/g),
    (m) => m[1]!,
  );
  const tools = getEnabledTools().map((t) => "/" + t.slug + "/");
  const paths = new Set(urls.map((url) => new URL(url).pathname));
  expect(paths.size).toBe(urls.length);
  const exported = readdirSync("apps/web/out", {
    recursive: true,
    encoding: "utf8",
  })
    .map((path) => path.replaceAll("\\", "/"))
    .filter(
      (path) =>
        /(^|\/)index\.html$/.test(path) &&
        !/^(workspace|404|_not-found)\//.test(path),
    )
    .map((path) => "/" + path.slice(0, -"index.html".length));
  const previews = PRESET_PAGES.filter((p) => !p.indexable).map((p) => p.path);
  for (const path of previews) {
    expect(paths.has(path), path).toBe(false);
    expect(await read(path), path).toMatch(/name="robots" content="noindex/);
  }
  expect([...paths, ...previews].sort()).toEqual(exported.sort());
  expect([...paths]).toEqual(expect.arrayContaining(tools));
  const titles = new Set<string>(),
    descriptions = new Set<string>(),
    links = new Set<string>();
  await page.route(/^https:\/\//, (r) => r.abort());
  await page.goto("/");
  for (const url of urls) {
    const path = new URL(url).pathname;
    expect(url).toBe(origin + path);
    expect(path).not.toMatch(/^\/(workspace|download|api)\//);
    for (const m of rules.matchAll(/^Disallow:\s*(\/\S*)/gim))
      expect(path.startsWith(m[1]!), path).toBe(false);
    const html = await read(path);
    const data = await page.evaluate((html) => {
      const d = new DOMParser().parseFromString(html, "text/html");
      const meta = (s: string) => d.querySelector(s)?.getAttribute("content");
      const schema = Array.from(
        d.querySelectorAll('script[type="application/ld+json"]'),
        (el) => JSON.parse(el.textContent!),
      ).flatMap((j) => j["@graph"] ?? j);
      return {
        title: d.title.trim(),
        desc: meta('meta[name="description"]')?.trim(),
        canonical: Array.from(
          d.querySelectorAll('link[rel="canonical"]'),
          (e) => e.getAttribute("href"),
        ),
        h1: Array.from(d.querySelectorAll("h1"), (e) => e.textContent?.trim()),
        robots: meta('meta[name="robots"]'),
        social: [
          'meta[property="og:title"]',
          'meta[property="og:description"]',
          'meta[name="twitter:card"]',
          'meta[name="twitter:title"]',
          'meta[name="twitter:description"]',
        ].map(meta),
        schema,
        hrefs: Array.from(d.links, (a) => a.getAttribute("href")!),
        badImages: Array.from(d.images)
          .filter((i) => !i.hasAttribute("alt") || !i.width || !i.height)
          .map((i) => i.src),
        faqs: d.querySelectorAll("#tool-faq + div details").length,
        related: d.querySelectorAll("#tool-related + div a").length,
        steps: d.querySelectorAll("#tool-steps + * h3").length,
      };
    }, html);
    expect(data.canonical, path).toEqual([url]);
    expect(data.h1, path).toEqual([expect.stringMatching(/\S/)]);
    expect(data.robots ?? "", path).not.toMatch(/noindex|none/i);
    expect(data.title && !titles.has(data.title), path).toBe(true);
    expect(data.desc && !descriptions.has(data.desc), path).toBe(true);
    titles.add(data.title);
    descriptions.add(data.desc!);
    expect(data.badImages, path).toEqual([]);
    const types = data.schema.map((s) => s["@type"]);
    expect(JSON.stringify(data.schema), path).not.toMatch(
      /"(@type":"(Review|AggregateRating)|aggregateRating")/i,
    );
    if (path === "/")
      expect(types).toEqual(
        expect.arrayContaining(["Organization", "WebSite"]),
      );
    if (tools.includes(path)) {
      await page.goto(path, { waitUntil: "load" });
      for (const width of [
        320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1440, 1920,
      ]) {
        await page.setViewportSize({ width, height: 850 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          path + " at " + width,
        ).toBeLessThanOrEqual(width);
      }
      expect(data.social.every(Boolean), path).toBe(true);
      expect(types, path).toEqual(
        expect.arrayContaining(["WebApplication", "BreadcrumbList"]),
      );
      const app = data.schema.find((s) => s["@type"] === "WebApplication");
      expect(app.name).toBeTruthy();
      expect(app.url, path).toBe(url);
      expect(data.steps, path).toBeGreaterThanOrEqual(3);
      if (STUDIO_TOOLS.some((t) => "/" + t.id + "/" === path)) {
        expect(data.faqs, path).toBeGreaterThanOrEqual(4);
        expect(data.related, path).toBeGreaterThanOrEqual(4);
      }
    }
    for (const href of data.hrefs) {
      const dest = new URL(href, url);
      if (dest.origin === origin && dest.pathname !== path)
        links.add(dest.pathname);
    }
  }
  for (const path of tools)
    expect(links.has("/workspace" + path), path).toBe(true);
  for (const path of paths)
    expect(links.has(path), "orphan " + path).toBe(true);
  for (const path of links)
    if (!paths.has(path)) {
      const html = await read(path);
      if (path.startsWith("/workspace/"))
        expect(html, path).toMatch(/name="robots" content="noindex/);
    }
  console.log({
    canonical: paths.size,
    tools: tools.length,
    links: links.size,
  });
});
