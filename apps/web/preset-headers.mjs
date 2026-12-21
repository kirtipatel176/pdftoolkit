// Mirror the private editor CSP without inheriting /workspace/ robots rules.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const base = readFileSync("public/_headers", "utf8");
const policy = base
  .split("/workspace/*")[1]
  ?.match(/^  Content-Security-Policy: .+$/m)?.[0];
if (!policy) throw Error("Missing workspace security policy");
const paths = [];
for (const entry of readdirSync("out", { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
  const dir = "out/" + entry.name;
  if (!readdirSync(dir).includes("index.html")) continue;
  const html = readFileSync(dir + "/index.html", "utf8");
  if (html.includes('data-processing-preset="' + entry.name + '"'))
    paths.push("/" + entry.name + "/");
}
if (!paths.length) throw Error("Missing processing preset routes");
writeFileSync(
  "out/_headers",
  base +
    "\n" +
    paths
      .sort()
      .map((p) => p + "\n" + policy + "\n  Referrer-Policy: no-referrer\n")
      .join("\n"),
);
