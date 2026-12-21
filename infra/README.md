# PDFToolkit Infrastructure & Deployment Runbook

## Architecture

`apps/web` compiles to a zero-server static export (`output: "export"`, `trailingSlash: true`) in `apps/web/out`.
Security headers (CSP, HSTS, COOP, WASM MIME types, and `/workspace/*` `no-store` / `noindex`) are defined in `apps/web/public/_headers` and copied directly into `apps/web/out/_headers`.

## Production release through Cloudflare Git integration

Cloudflare Workers Builds is connected directly to GitHub and deploys the configured production branch. GitHub Actions runs validation on pull requests and pushes. Require the Typecheck, Lint, Unit Tests & Build check and the Security & Quality Checks workflow before merging into `main`. Protect `main` from direct pushes so Cloudflare only sees approved, checked commits. Confirm the production branch in Cloudflare matches `main`.

Cloudflare manages the deployment connection through its GitHub App and its Workers Builds credentials. This project does not need `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, or `PRODUCTION_PUBLIC_ENV` in GitHub Actions. Set production `NEXT_PUBLIC_*` build values in Workers Builds. They are public in browser code, so never place private credentials in them.

In the Cloudflare dashboard, confirm Workers Builds is connected to this repository and `main`, the production build command is `pnpm install --frozen-lockfile && pnpm build`, and the output serves the root `wrangler.toml` asset directory. Keep the Worker name aligned with that Wrangler file. Disable any additional Pages, Workers Builds or host integrations for the same production hostname. After merging, confirm the GitHub check and the matching Cloudflare deployment commit both succeed, then inspect the homepage, one tool and one private workspace.

GitHub branch protection is an external repository setting. This code cannot prove it is enabled. Without required checks and blocked direct pushes, Cloudflare can deploy a commit before GitHub Actions finishes or when a contributor pushes straight to `main`.

### Cloudflare `www` redirect

In the `pdftoolkit.in` zone, keep `www` proxied and create a **Single Redirect** under **Rules → Redirect Rules**. Match `http.host eq "www.pdftoolkit.in"` and set the dynamic target to `concat("https://pdftoolkit.in", http.request.uri.path)`. Select status `301` and enable **Preserve query string**. The edge rule serves the redirect without contacting an origin for `www`.

Verify that an HTTPS request to `www.pdftoolkit.in/compress-pdf/?target=200&unit=kb` returns `301` with the apex host and the same path and query, followed by `200` on the apex.

## Advertising build settings

Set `NEXT_PUBLIC_ADS_ENABLED=true` in the hosting build environment to enable
the public ad placements. Set `NEXT_PUBLIC_ADSTERRA_SMARTLINK_ENABLED=true`
and `NEXT_PUBLIC_ADSTERRA_SMARTLINK_URL` to the approved HTTPS Adsterra link to
show the labeled, optional sponsor link on eligible public tool pages after
advertising consent. Workspace downloads use the browser's file download directly.

AdSense ownership verification is available through the public publisher meta
tag and root `ads.txt`. Loading ads through AdSense would require Google's
supported nonce-based CSP integration and production verification. The static
export currently serves labeled display placements through its existing provider.

Set `NEXT_PUBLIC_DIRECT_SPONSOR_NAME` and `NEXT_PUBLIC_DIRECT_SPONSOR_URL` to a
direct sponsor's name and HTTPS landing page to show a sponsor placement before
consent or after visitors reject optional cookies. This placement loads no ad
network scripts. The sponsor's website opens only when the visitor selects the link.

For additional fixed banner sizes, copy the matching public key and script URL
from the Adsterra dashboard into the production build settings.
A key alone cannot load a banner. If a provider-issued host changes, verify it
and update the script origin allowlist and public-page CSP together. Rebuild the
static export after changing any public variable.

## Rollback Procedure

- **Cloudflare Workers**: Dashboard → **Workers & Pages → pdftoolkit → Deployments** → **Rollback to this deployment** on the previous healthy build.
- **Git**: `git revert <bad-commit>` and push to `main`.
