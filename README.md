# PDFToolkit

**Every file. Made simple.** — Free, privacy-first client-side PDF utility platform (`https://pdftoolkit.in/`).

All PDF processing (merging, splitting, rotating, page organization, compression, conversion, AES-256 encryption, and decryption) runs locally in the browser using WebAssembly and Web Workers—files never leave the user's device.

## Workspace Structure

```text
pdftoolkit/
├── apps/
│   └── web/                      # Next.js 16 (App Router, static export -> apps/web/out)
├── packages/
│   ├── advertisement-manager/    # Provider-independent ad lifecycle & consent controllers
│   ├── analytics/                # Privacy-safe GA4 event dispatcher
│   ├── cleanup-manager/          # Temporary buffer/object-URL cleanup manager
│   ├── config/                   # Limits, domain config, security headers, ad config
│   ├── download-manager/         # Controlled manual download manager & Blob download helper
│   ├── pdf-engine/               # Client-side PDF processing, rendering, & WASM compression
│   ├── security-engine/          # Magic-byte validation, filename sanitization, AES-256 helpers
│   ├── seo/                      # Centralized SEO metadata, guides, & JSON-LD structured data
│   ├── tool-registry/            # Tool definitions, release flags, & compression presets
│   ├── types/                    # Shared TypeScript contracts
│   ├── ui/                       # Shared React UI primitives (Button, Badge)
│   ├── utils/                    # Shared formatting, class-merging, & filename utilities
│   ├── validation-engine/        # File size, MIME, & page-range validation
│   └── worker-manager/           # Typed Web Worker protocol & lifecycle orchestration
├── infra/
│   ├── cloudflare-pages/         # Cloudflare Pages wrangler.toml configuration
│   └── README.md                 # Cloud hosting deployment & rollback runbook
├── docs/                         # Architecture, privacy, threat model, & security docs
├── tests/                        # Unit (Vitest) & E2E (Playwright) test suites
├── .github/workflows/
│   ├── ci.yml                    # Typecheck, lint, unit tests, & build workflow
│   └── security.yml              # Full verification, audit, E2E, & Gitleaks secret scan
├── .env.example                  # Public environment variable template
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## Getting Started

```bash
pnpm install
cp .env.example apps/web/.env.local
pnpm dev
```

## Verification Commands

```bash
pnpm typecheck                  # TypeScript check across all workspace packages
pnpm --filter @pdftoolkit/web lint
pnpm test                       # Vitest unit tests
pnpm build                      # Production static export (outputs to apps/web/out)
pnpm test:e2e                   # Playwright end-to-end tests
pnpm audit --audit-level=high   # Dependency vulnerability audit
```

## Deployment

See [infra/README.md](infra/README.md) for Cloudflare Pages and Vercel deployment instructions.
