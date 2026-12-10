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
- **Domain Redirect (`www` → apex)**: Configure `www.pdftoolkit.in/*` → `https://pdftoolkit.in/$1` (301) via **Cloudflare Dashboard → Rules → Redirect Rules** (Cloudflare Workers `_redirects` only supports relative source paths).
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

## Option 2: Vercel

- **Root directory**: `/`
- **Install command**: `pnpm install --frozen-lockfile`
- **Build command**: `pnpm --filter @pdftoolkit/web build`
- **Output directory**: `apps/web/out`
- Configure response headers matching `apps/web/public/_headers` in Vercel project settings or `vercel.json`.

## Rollback Procedure

- **Cloudflare Pages**: Dashboard → **Workers & Pages → pdftoolkit → Deployments** → **Rollback to this deployment** on the previous healthy build.
- **Git**: `git revert <bad-commit>` and push to `main`.
