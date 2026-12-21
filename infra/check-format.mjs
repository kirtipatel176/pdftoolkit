import { execFileSync } from "node:child_process";
const base = process.argv[2];
if (!/^[a-f0-9]{40}$/.test(base ?? ""))
  throw Error("Missing comparison commit");
const files = execFileSync(
  "git",
  ["diff", "--name-only", "--diff-filter=ACMR", "-z", base, "HEAD"],
  { encoding: "utf8" },
)
  .split("\0")
  .filter(
    (path) =>
      /\.(?:tsx?|md|json|css|mjs|ya?ml)$/.test(path) &&
      path !== "pnpm-lock.yaml",
  );
if (files.length)
  execFileSync("pnpm", ["exec", "prettier", "--check", "--", ...files], {
    stdio: "inherit",
  });
