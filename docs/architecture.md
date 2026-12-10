# PDFToolkit — Technical Architecture

## Overview

PDFToolkit (`pdftoolkit.in`) is a privacy-first, browser-first online PDF, image, compression, and application utility platform. Tagline: **Every file. Made simple.**

## Current Phase (Homepage Foundation)

Implemented in this phase:
- Monorepo workspace (`pnpm` + `turbo`) with strict TypeScript (`tsconfig.base.json`)
- `@pdftoolkit/types`: Shared contracts for tools, limits, compression settings, advertisements, security modules, backend API v1 endpoints, and privacy-safe analytics
- `@pdftoolkit/config`: Decimal byte limits (`1 KB = 1000 B`, `1 MB = 1,000,000 B`), capability-based device limits, security limits, domain separation config, and advertisement placement config
- `@pdftoolkit/tool-registry`: All 32 planned tools (14 PDF, 12 Image, 6 Application) + 16 compression preset definitions (8 PDF, 8 Image)
- `@pdftoolkit/advertisement-manager`: Provider-independent ad adapter architecture, consent manager, max-2-slot guard, and compliant download transition controller
- `@pdftoolkit/seo` & `@pdftoolkit/analytics`: Centralized SEO metadata, JSON-LD builders, and consent-gated privacy-safe analytics dispatcher
- `@pdftoolkit/web`: Next.js 16 App Router static-export-ready homepage implementing the Document Red design system, universal search, category filtering, tool sections, compression presets, dev-only ad slot previews, security/privacy overview, and FAQ

## Known Limitations & Future Phases

Not implemented in this homepage-only phase:
- Actual PDF processing (`pdf-lib`, `PDF.js`, `qpdf`, WASM compression)
- Actual image processing (Canvas, `OffscreenCanvas`, `browser-image-compression`, HEIC decoding)
- Isolated `tools.pdftoolkit.in` workspace app (`apps/workspace`)
- Backend Cloudflare Workers / Hono API (`apps/api`) & R2 temporary storage
- Live Google AdSense / GAM / video interstitial scripts
- Mandatory Turnstile verification or server-enforced download tokens
