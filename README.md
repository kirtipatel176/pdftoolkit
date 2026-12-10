# PDFToolkit

**Every file. Made simple.** — Free, privacy-first online PDF and image utility platform (`https://pdftoolkit.in/`).

## Workspace Structure

- `apps/web` — Next.js 16 (App Router, static export) public homepage & SEO foundation
- `packages/types` — Shared TypeScript contracts (tools, limits, ads, security, API v1, analytics)
- `packages/config` — Centralized decimal limits, domain configuration, security limits, ad placements
- `packages/tool-registry` — Registry of 32 planned tools and 16 compression presets
- `packages/advertisement-manager` — Provider-independent advertisement manager and controllers
- `packages/analytics` — Privacy-safe GA4 event dispatcher
- `packages/seo` — Centralized SEO metadata and JSON-LD structured data helpers
- `docs/` — Architecture documentation
- `tests/unit/` — Vitest unit test suite

## Commands

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm --filter @pdftoolkit/web lint
pnpm build
```
