# PDFToolkit Infrastructure & Deployment Runbook

## Architecture

`apps/web` compiles to a zero-server static export (`output: "export"`, `trailingSlash: true`) in `apps/web/out`.
Security headers (CSP, HSTS, COOP, WASM MIME types, and `/workspace/*` `no-store` / `noindex`) are defined in `apps/web/public/_headers` and copied directly into `apps/web/out/_headers`.

## Option 1: Cloudflare Workers & Pages (Recommended)

### Cloudflare Workers Builds (with `npx wrangler deploy`)
- **Repository**: `kirtipatel176/pdftoolkit` (`main` branch)
- **Root directory**: `/`
- **Build command**: `pnpm run build`
- **Deploy command**: `cd apps/web && npx wrangler deploy`
- **Config**: `wrangler.toml` (root) or `apps/web/wrangler.toml` (serves `apps/web/out` as Static Assets with `404-page` handling and `_headers`)
- **Environment variables**:
  - `NODE_VERSION=20.19.0`
  - Public `NEXT_PUBLIC_*` variables from `.env.example`

### Cloudflare Pages (Alternative)
- **Root directory**: `/`
- **Build command**: `pnpm install --frozen-lockfile && pnpm --filter @pdftoolkit/web build`
- **Build output directory**: `apps/web/out`

### Manual CLI Deploy
```bash
pnpm install --frozen-lockfile
pnpm --filter @pdftoolkit/web build
npx wrangler pages deploy apps/web/out --project-name=pdftoolkit
```

### Cloudflare `www` redirect

In the `pdftoolkit.in` zone, keep `www` proxied and create a **Single Redirect** under **Rules → Redirect Rules**. Match `http.host eq "www.pdftoolkit.in"` and set the dynamic target to `concat("https://pdftoolkit.in", http.request.uri.path)`. Select status `301` and enable **Preserve query string**. The edge rule serves the redirect without contacting an origin for `www`.

Verify that an HTTPS request to `www.pdftoolkit.in/compress-pdf/?target=200&unit=kb` returns `301` with the apex host and the same path and query, followed by `200` on the apex.

## Option 2: Vercel

- **Root directory**: `/`
- **Install command**: `pnpm install --frozen-lockfile`
- **Build command**: `pnpm --filter @pdftoolkit/web build`
- **Output directory**: `apps/web/out`
- Configure response headers matching `apps/web/public/_headers` in Vercel project settings or `vercel.json`.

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
from the Adsterra dashboard into the banner size's variables in `.env.example`.
A key alone cannot load a banner. If a provider-issued host changes, verify it
and update the script origin allowlist and public-page CSP together. Rebuild the
static export after changing any public variable.

## Rollback Procedure

- **Cloudflare Pages**: Dashboard → **Workers & Pages → pdftoolkit → Deployments** → **Rollback to this deployment** on the previous healthy build.
- **Git**: `git revert <bad-commit>` and push to `main`.
