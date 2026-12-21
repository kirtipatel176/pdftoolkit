import { createGzip } from "node:zlib";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve(process.cwd(), "apps/web/out");
const PORT = Number(process.env.E2E_PORT || 4173);
const headerRules = fs.readFileSync(path.join(OUT_DIR, "_headers"), "utf8");
const cspFor = (rule) =>
  headerRules
    .split(/\r?\n\r?\n/)
    .find((block) => block.split(/\r?\n/, 1)[0] === rule)
    ?.match(/^\s+Content-Security-Policy: (.+)$/m)?.[1];
const publicCsp = cspFor("/*");
const workspaceCsp = cspFor("/workspace/*");
const redirects = new Map(
  fs
    .readFileSync(path.join(OUT_DIR, "_redirects"), "utf8")
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const [source, location, status] = line.split(/\s+/);
      return [source, { location, status: Number(status) }];
    }),
);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".woff2": "font/woff2",
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  const redirect = redirects.get(urlPath);
  if (redirect) {
    res.writeHead(redirect.status, { Location: redirect.location });
    res.end();
    return;
  }
  let filePath = path.join(OUT_DIR, decodeURIComponent(urlPath));

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  } else if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) {
    filePath = `${filePath}.html`;
  }

  if (!fs.existsSync(filePath)) {
    const notFound = path.join(OUT_DIR, "404.html");
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : "Not found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const documentCsp = urlPath.startsWith("/workspace/")
    ? [publicCsp, workspaceCsp].filter(Boolean).join(", ")
    : [publicCsp, cspFor(urlPath)].filter(Boolean).join(", ");
  // Exercise HTTP content negotiation for text assets in the static export.
  const gzip =
    /\bgzip\b/.test(req.headers["accept-encoding"] || "") &&
    [".js", ".mjs", ".html", ".css", ".svg", ".json", ".xml", ".txt"].includes(
      ext,
    );
  res.writeHead(200, {
    Vary: "Accept-Encoding",
    ...(gzip && { "Content-Encoding": "gzip" }),
    "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    "Cross-Origin-Opener-Policy": "same-origin",
    ...(ext === ".html" &&
      documentCsp && { "Content-Security-Policy": documentCsp }),
  });
  const stream = fs.createReadStream(filePath);
  (gzip ? stream.pipe(createGzip()) : stream).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Static E2E server listening on http://127.0.0.1:${PORT}`);
});
