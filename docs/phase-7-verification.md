# PDFToolkit Phase 7 baseline verification

This records the first implementation. See [the production review](phase-7-production.md) for subsequent fixes, deployment changes and final test results.

The local static export contains 40 tools, up from 23. There are 19 tools in the PDF category and 21 in the image category. Each tool has a public page and a private workspace. No production deployment, remote push, indexing request or new infrastructure was performed.

## Architecture and privacy

The project uses pnpm 10.12.4 with pnpm-lock.yaml, Next.js 16.5.1 static export, React, TypeScript 5.9.3, Vitest and Playwright. The existing main-branch workflow, Cloudflare headers, advertising configuration, analytics identifiers and robots rules remain unchanged. No project dependency was added or removed. Playwright Firefox was downloaded to the local browser cache for testing.

The public routes reuse the existing landing template, search, categories, metadata, JSON-LD and sitemap. Workspaces open by full navigation with their own content security policy, excluded from the sitemap and blocked in robots.txt. Browser canvas and native image decoding handle photos. PDF processing uses the existing pdf-lib, PDF.js and document validation pipeline. The PDF engine is loaded on demand. The new tools introduce no server uploads, user accounts, external processing or persistent document storage.

## New public paths

Each path below has a corresponding route prefixed with `/workspace`. For example, `/sign-pdf/` opens `/workspace/sign-pdf/`.

| Tool                             | Public path                      | Workflow                                                                               |
| -------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------- |
| Passport Size Photo Maker        | `/passport-size-photo-maker/`    | Set the print size and resolution, then move the portrait in the frame.                |
| Signature Resizer                | `/signature-resizer/`            | Choose the signature box and add a little padding around the ink.                      |
| Exam Photo and Signature Resizer | `/exam-photo-signature-resizer/` | Select the exact notification and check whether the portal also requires live capture. |
| Merge Images                     | `/merge-images/`                 | Select a layout, move the files into order and check the spaces between pictures.      |
| Add Watermark to PDF             | `/watermark-pdf/`                | Choose pages and move the watermark clear of important text.                           |
| Add Watermark to Image           | `/watermark-image/`              | Choose a logo or type a credit, then drag it into position.                            |
| Sign PDF                         | `/sign-pdf/`                     | Choose a page and drag your own signature to the signing line.                         |
| Add Blank Pages to PDF           | `/add-blank-pages-to-pdf/`       | Choose an insertion point and check the paper size for duplex printing.                |
| Add Text to Image                | `/add-text-to-image/`            | Enter your caption and drag its anchor away from the edge.                             |
| Photo Collage Maker              | `/photo-collage-maker/`          | Select a picture and adjust its framing independently of the other cells.              |
| Rotate Image                     | `/rotate-image/`                 | Pick the clockwise angle that puts the top of the image upright.                       |
| Flip Image                       | `/flip-image/`                   | Select a horizontal or vertical reflection and check any lettering.                    |
| Image Dimension Checker          | `/image-dimension-checker/`      | Review the decoded dimensions after camera orientation is applied.                     |
| PDF Page Counter                 | `/pdf-page-counter/`             | Read the total and compare the page dimensions in the report.                          |
| Image to Grayscale               | `/grayscale-image/`              | Set intensity to 100% for full grayscale or reduce it to retain some colour.           |
| Image Background Colour          | `/image-background-color/`       | Choose a colour and check the edges of transparent objects.                            |
| Image to PDF                     | `/image-to-pdf/`                 | Move the images into reading order and choose the printable area.                      |

The two inspection tools show a local report without creating a redundant copy. Image to PDF supports mixed inputs, including WebP, on separate PDF pages. Signing adds only a visible electronic mark. Editing a PDF may invalidate existing certificate signatures. Keep the original.

## Existing tools and presets

Existing PDF and image result screens offer Save or share where the browser accepts the file. Sharing requires a user action. The new editors keep their output available for repeated manual downloads, clear stale results after changes and ignore cancelled jobs. Mixed selections retain valid images. The existing structure-aware PDF checks were retained. They distinguish displayed code and normal hyperlinks from executable actions. The reports and tests do not establish antivirus protection.

All ten requested compression sizes were already present in Compress Image. The signature and photo tools expose the eight requested signature and photo shortcuts through shared controls. The general size selector offers seven standard physical sizes plus 200 × 230 px. Additional sizes use custom fields. No duplicate size-specific SEO pages were created. JPEG quality search is bounded and uses actual bytes. PNG export keeps its lossless encoding. An out-of-range result is downloadable with a warning. Files are never padded to meet a minimum.

## Application sources

Checked on 21 December 2026. Use the exact application year, procedure and provider. A numeric match cannot establish that the photo or signature will be accepted.

- [GATE 2027](https://gate2027.iitm.ac.in/photograph_and_signature) supplies the JPEG bounds, aspect ratios, file ranges and appearance instructions. The tool checks dimensions, ratios and bytes. The user checks face coverage of 60–70%, handwriting coverage of 70–80%, background, ink and lighting.
- [SSC CGL 2026 notice](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf#page=18) requires live photography. Only the approximately 60 × 20 mm JPG signature field allows preparation, with a 10–20 KB range.
- [IBPS PO XV](https://www.ibps.in/wp-content/uploads/Detailed-Notification_CRP-PO-XV_10.7.25.pdf#page=38) is labeled as a historical 2025 example. Its pixel sizes are preferred and its photo step also requires live capture.
- [Form 93](https://tinpan.proteantech.in/downloads/pan/download/Form%2093.pdf#page=4) covers physical PAN applications with two 35 × 45 mm colour photographs on white. Online providers and custom PAN dimensions remain separate.
- [UIDAI](https://uidai.gov.in/hi/aadhaar-app-faq) and [Instant e-PAN](https://www.incometax.gov.in/iec/foportal/help/e-filing-generate-instant-e-pan-faq) have guidance panels without a saved-photo upload.

Manual settings are available for SSC CHSL, MTS, GD and CPO, UPSC Civil Services, NDA and CDS, RRB NTPC, Group D and ALP, other railway recruitment, IBPS Clerk/CSA, RRB and SO, SBI PO and Clerk, RBI Assistant and Grade B, JEE Main and Advanced, NEET UG, CUET UG and PG, CAT, CMAT, UGC NET, CTET, CLAT, OJAS Gujarat, GPSC, GSSSB, Gujarat Police, Talati, Junior Clerk, Gujarat TET and Gujarat High Court recruitment. Current notices for those 36 entries were not verified. Indian passport, voter ID, driving licence and provider-specific online PAN also require the user's current instructions.

## Verification

| Check                                           | Observed result                                                                                                                                             |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript                                      | Passed for the web app and all 15 package configurations                                                                                                    |
| ESLint                                          | Zero errors. One existing React Compiler warning at reference-workspaces.tsx line 296 for React Hook Form watch                                             |
| Vitest unit, integration and performance suites | 149 passed in 18 files                                                                                                                                      |
| Next.js production export                       | Passed, 140 generated pages including framework and workspace routes                                                                                        |
| Full Chromium suite                             | 64 passed, 5 skipped. Skips require configured advertising or analytics fixtures                                                                            |
| Phase 7 in desktop Firefox                      | 22 passed                                                                                                                                                   |
| Phase 7 in mobile WebKit, iPhone 15 profile     | 22 passed                                                                                                                                                   |
| Phase 7 in mobile Chromium, Pixel 7 profile     | 22 passed                                                                                                                                                   |
| Sitemap                                         | 95 unique URLs, previously 78. Unique titles and descriptions, one H1, matching canonical and no noindex on every listed URL                                |
| Internal links                                  | 135 distinct local path destinations existed in the export. Every sitemap path had an incoming link                                                         |
| Print verification                              | The 35 × 45 mm preset at 300 DPI produced 413 × 531 px. A4 with 5 mm margins and 2 mm spacing rendered 30 copies in five columns and six rows using Poppler |

Browser checks covered all new routes, blocked external requests, manual downloads and reopening, exam and service switching, EXIF rotation, signatures, text and logo marks, selective PDF overlays, mixed files, file-size warnings, PNG density, cancellation and double submission. The exam workspace overflow check ran at 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 and 1920 CSS pixels. The tests observed no processing uploads. They do not cover every combination of settings.

## Performance and open limits

At a 390 px viewport in a local Chromium run with external requests blocked, LCP was 132 ms on the passport public page, 76 ms in its workspace and 40 ms in the exam workspace. CLS was 0 for those loads. A targeted axe-core check found no WCAG 2 A/AA or 2.1 AA rule violations on those three sampled screens. These are single-run local observations. Production LCP, CLS, INP, Lighthouse scores and search rankings remain unmeasured.

No physical iPhone, iPad, Android, printer, Windows Edge or macOS Safari was tested. Native camera selection, sharing, downloads in in-app browsers and third-party ad creatives need real-device and production verification. Thin strokes may be lost at very small sizes. Check the enlarged result. Transparent pixels can be filled with a colour, but background removal is unavailable. Processing uses browser memory, with device caps and bounded previews. Native encoding and synchronous canvas operations cannot always be interrupted mid-operation. Cancellation prevents a stale result from being published.

## Files changed or added

- `apps/web/src/app/[imageTarget]/page.tsx`
- `apps/web/src/components/ads/download-ad-controller.tsx`
- `apps/web/src/components/home/faq-section.tsx`
- `apps/web/src/components/home/security-privacy-section.tsx`
- `apps/web/src/components/layout/header.tsx`
- `apps/web/src/components/results/result-summary.tsx`
- `apps/web/src/components/tools/pdf-tool-landing.tsx`
- `apps/web/src/components/workspace/image-tool-workspace.tsx`
- `apps/web/src/components/workspace/pdf-tool-workspace.tsx`
- `packages/pdf-engine/src/index.ts`
- `packages/seo/src/registry.ts`
- `packages/seo/src/roadmap.ts`
- `packages/tool-registry/src/categories.ts`
- `packages/tool-registry/src/index.ts`
- `packages/tool-registry/src/tools.ts`
- `tests/e2e/image/phase6-image-tools.spec.ts`
- `tests/e2e/pdf/phase5-release.spec.ts`
- `tests/unit/seo-registry.test.ts`
- `tests/unit/tool-registry.test.ts`
- `apps/web/src/app/workspace/[studio]/page.tsx`
- `apps/web/src/components/studio/controls.tsx`
- `apps/web/src/components/studio/image.ts`
- `apps/web/src/components/studio/mark-controls.tsx`
- `apps/web/src/components/studio/presets.ts`
- `apps/web/src/components/studio/save.tsx`
- `apps/web/src/components/studio/studio.css`
- `apps/web/src/components/studio/studio.tsx`
- `packages/pdf-engine/src/studio.ts`
- `packages/tool-registry/src/studio.ts`
- `tests/e2e/image/studio.spec.ts`
- `tests/unit/studio.test.ts`
- `docs/phase-7-verification.md`
