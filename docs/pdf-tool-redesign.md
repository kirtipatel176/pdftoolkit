# PDFToolkit redesign and verification

The redesign covers all 14 released PDF tools and the shared mobile navigation. Merge PDF was the pilot. Its complete mobile flow passed before the new landing layout was applied to the other tools.

## What changed

The old tool pages gave repeated cards, privacy copy, and technical labels nearly as much space as the file action. The redesign starts with a breadcrumb, one heading, one description, and a prominent file-selection control. It follows with three illustrated steps, tool-specific features, practical use cases, related tools, and short FAQ rows. The Merge PDF diagram uses inline SVG. Other tool illustrations and interface icons use Lucide.

On phones, the header is 56 px tall, the tool button is 54 px tall, and the page keeps a 16 px gutter. The menu and search use a modal with background-scroll lock and Escape support. Search loads the tool registry on demand. The footer and directories use tighter spacing at small widths. The primary button uses a darker shade of the brand red to achieve 5.26:1 contrast with white text.

The processing screen first shows the native picker, then file arrangement and settings. File rows show the filename and size, with move and remove controls. Merge, JPG to PDF, and PNG to PDF also support touch dragging. The workspace presents progress and results separately from the editable inputs. It guards against duplicate jobs, retains the inputs after cancellation, and makes the completed file available for another download until cleanup or expiration. The mobile process bar sits in the layout, reserves space for its content and safe area, and hides when the visual viewport indicates an onscreen keyboard. The workspace is entered by a full document navigation so its security headers apply. The native file picker starts in that separate document, so the public button and device picker are two distinct interactions.

## Tool-specific workflows

| Tool | Main settings and output |
| --- | --- |
| Merge PDF | Arrange files, optionally select pages from each PDF or name the output, then save one PDF. |
| Split PDF | Choose page ranges, selected pages, or a fixed interval and save the parts. |
| Compress PDF | Select a preset or target size and see the actual result, including missed targets. |
| PDF to JPG | Select pages, resolution, and JPG quality. |
| JPG to PDF | Arrange images and choose PDF page size, orientation, and margins. |
| PNG to PDF | Arrange PNGs and choose a PDF page layout. |
| PDF to PNG | Select pages and image resolution. |
| Rotate PDF | Choose the angle and which pages to rotate. |
| Remove PDF Pages | Select pages to remove and save a new copy. |
| Extract PDF Pages | Select pages and save one PDF or a ZIP of individual PDFs. |
| Organize PDF | Reorder, rotate, duplicate, or remove pages. |
| Add Page Numbers | Choose the position, format, and starting number. |
| Protect PDF | Set and confirm a password and choose supported PDF permissions. |
| Unlock PDF | Enter the existing password and confirm authorization when required. |

## Fixes and limits

- Merge PDF allows up to 10 desktop inputs, 20 MB and 200 pages per input, 50 MB of combined input, and 300 pages in the merged output. Tablet and mobile limits depend on device capability. Mobile defaults are up to 5 inputs, 10 MB and 50 pages per input, and 20 MB total. The maximum merged output remains 300 pages.
- The byte-level PDF validator can miss pages stored in compressed object streams. The existing per-device page limit is now checked against the decoded PDF page tree as well. Tests cover a 301-page rejected merge, a 300-page merge using a page range, and rejection above the mobile per-file cap.
- Single-input tools now reject multiple dropped files instead of accepting extra inputs that the processor would ignore. Size and count errors show the applicable limit. The JPG picker accepts both .jpg and .jpeg.
- The result button downloads the file directly once the configured consent requirements are met. SmartLink uses a clearly labeled link on the public tool page. It opens in a new tab and stays separate from the file controls. No external ad scripts or ad links are placed in the processing workspace.
- Desktop keeps the leaderboard above the tool. Phones and tablets see the file action first and the content ad beneath it. The existing ad consent, responsive slots, no-fill detection, direct sponsor configuration, and provider controls are used. The redesign retains the existing regional download-consent rule.

## Search and performance

The existing public paths, canonical URLs, titles, descriptions, Open Graph tags, and sitemap coverage were checked across all 14 routes. The pages have semantic headings, crawlable instructions, and matching FAQ and breadcrumb structured data. Merge PDF now has six FAQs that describe the actual workflow and limits. Analytics and Search Console configuration code is unchanged.

The figures are bytes from two local production exports with ads disabled and the same font configuration. HTML and unique JavaScript files referenced by initial script tags were gzipped individually. These are asset sizes, independent of live caching, lazy chunks, CSS, fonts, or Core Web Vitals.

| Route | HTML gzip, before → after | Initial JS gzip, before → after |
| --- | ---: | ---: |
| Home | 20,509 → 20,583 B | 210,366 → 212,396 B |
| Merge PDF | 12,411 → 11,725 B | 202,282 → 200,476 B |
| Split PDF | 11,503 → 9,979 B | 202,282 → 200,476 B |
| Merge workspace | 6,310 → 4,241 B | 494,944 → 499,040 B |

The browser confirmed that the homepage does not fetch QPDF WASM on initial load. The workspace ships slightly more initial JavaScript while its initial HTML is smaller.

## Verification

| Check | Result |
| --- | --- |
| Unit, integration, security, and performance tests | 80 passed. |
| Desktop Chromium | 19 browser tests passed. The ads-enabled cases were run in their own build. |
| Chromium with a Pixel 7 profile | All 14 tools completed processing and downloaded through the grouped 8-test suite. Touch dragging, cancellation, search, and repeat download also passed in mobile-profile tests. |
| WebKit with an iPhone 15 profile | 10 browser tests passed, including the complete 14-tool suite and repeated download. |
| Desktop WebKit | All 8 tool-flow and layout tests passed. |
| WebKit with an iPad profile | 2 selected checks passed for portrait and landscape layout and 7 page-organization tools. |
| Firefox at a small viewport | Merge PDF and navigation/search passed. |
| Ads-enabled build with simulated provider responses | 6 passed. Covers direct sponsor, desktop and mobile placement, empty leaderboard, labeled SmartLink, workspace isolation, and the configured download consent prompt. |
| GA4 and Search Console | Synthetic build values verified GA4 consent and exclusion from the workspace, and the Search Console meta tag rendered. |
| Production static export and TypeScript | Build generated all 47 routes. TypeScript passed. |
| ESLint | No errors. The existing React Hook Form compiler warning remains in the reference workspace. |

The browser checks exercised the file-input chooser event, file selection, validation, removal, touch and button-based file reordering, settings, processing, cancellation, encrypted input, invalid files, download contents, repeat downloads, compact navigation, and search. The responsive checks ran from 320 px through 1920 px and included a landscape view. Page metadata, Open Graph URLs, FAQ and breadcrumb structured data, and sitemap URLs were checked. Physical Android, Samsung Internet, iPhone, and iPad behavior, live provider fill and analytics delivery, and real-user performance metrics require a device or deployment test.

## Release and rollback

The redesign was checked on local production builds. Before releasing, test the same commit on a Cloudflare preview with the intended provider and public build settings. Confirm the live banner fills on eligible public pages, the sponsor link is distinct, and PDF processing and downloads work with the configured consent preferences. Follow the [deployment runbook](../infra/README.md) after approval. If a release needs to be rolled back, restore the previous verified Cloudflare deployment and revert the redesign commit before the next Git-based build. Keep unrelated local edits out of that commit.

## Changed files

The existing consent-banner edit was left untouched. The existing mobile padding edit in the result card is preserved alongside the result changes.

### Public routes and app styles

- `apps/web/src/app/add-page-numbers/page.tsx`
- `apps/web/src/app/compress-pdf/page.tsx`
- `apps/web/src/app/extract-pdf-pages/page.tsx`
- `apps/web/src/app/globals.css`
- `apps/web/src/app/jpg-to-pdf/page.tsx`
- `apps/web/src/app/organize-pdf/page.tsx`
- `apps/web/src/app/pdf-to-jpg/page.tsx`
- `apps/web/src/app/pdf-to-png/page.tsx`
- `apps/web/src/app/png-to-pdf/page.tsx`
- `apps/web/src/app/protect-pdf/page.tsx`
- `apps/web/src/app/remove-pdf-pages/page.tsx`
- `apps/web/src/app/rotate-pdf/page.tsx`
- `apps/web/src/app/split-pdf/page.tsx`
- `apps/web/src/app/unlock-pdf/page.tsx`

### Shared interface

- `apps/web/src/components/ads/download-ad-controller.tsx`
- `apps/web/src/components/home/hero-search.tsx`
- `apps/web/src/components/layout/footer.tsx`
- `apps/web/src/components/layout/header.tsx`
- `apps/web/src/components/results/result-summary.tsx`
- `apps/web/src/components/settings/output-format.tsx`
- `apps/web/src/components/tools/phase4-tool-page.tsx`
- `apps/web/src/components/tools/tool-category-layout.tsx`
- `apps/web/src/components/tools/tool-page-layout.tsx` (removed)
- `apps/web/src/components/tools/workspace-launch-button.tsx`
- `apps/web/src/components/workspace/file-indicators.tsx`
- `apps/web/src/components/workspace/file-picker.tsx`
- `apps/web/src/components/workspace/pdf-tool-workspace.tsx`
- `apps/web/src/components/workspace/reference-workspaces.tsx`
- `apps/web/src/components/workspace/workspace-layout.tsx`
- `apps/web/src/components/ads/sponsored-tool-link.tsx`
- `apps/web/src/components/tools/pdf-tool-copy.ts`
- `apps/web/src/components/tools/pdf-tool-landing.tsx`
- `apps/web/src/components/tools/pdf-tool-limits.ts`

### State and shared packages

- `apps/web/src/stores/processing-store.ts`
- `packages/config/src/security-config.ts`
- `packages/pdf-engine/src/core/pdf-loader.ts`
- `packages/pdf-engine/src/processors/merge-pdf.ts`
- `packages/seo/src/registry.ts`
- `packages/tool-registry/src/tools.ts`
- `packages/validation-engine/src/batch-validator.ts`

### Verification

- `playwright.config.ts`
- `tests/e2e/pdf/adsterra-ads.spec.ts`
- `tests/e2e/pdf/all-pdf-tools.spec.ts`
- `tests/e2e/pdf/phase5-release.spec.ts`
- `tests/unit/pdf/pdf-engine.test.ts`
- `tests/e2e/pdf/mobile-tool-flow.spec.ts`

### Documentation

- `infra/README.md`
- `docs/pdf-tool-redesign.md`
