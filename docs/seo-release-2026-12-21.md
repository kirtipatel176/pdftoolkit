# PDFToolkit SEO release and follow-up

## Search Console baseline

The [sitemap-filtered indexed pages report](https://search.google.com/search-console/index/drilldown?resource_id=sc-domain%3Apdftoolkit.in&pages=SITEMAP&sitemap=https%3A%2F%2Fpdftoolkit.in%2Fsitemap.xml) was last updated on 18 December 2026. It listed 66 indexed URLs, including the homepage, all 23 tool pages and all eight PDF size pages. Search Console showed 74 indexed URLs across all known pages. That broader count can include URLs outside the sitemap.

The following seven guides from the 73-URL sitemap were absent from the 66 examples. The sitemap was read on 19 December, after the indexing report date. Check each URL in URL Inspection before diagnosing an exclusion. The summary and reason rows showed different counts.

- [PDF to PNG](https://pdftoolkit.in/guides/how-to-convert-pdf-to-png/)
- [Compress a scanned PDF](https://pdftoolkit.in/guides/how-to-compress-a-scanned-pdf/)
- [JPG, PNG and WebP comparison](https://pdftoolkit.in/guides/jpg-vs-png-vs-webp/)
- [Compress images in the browser](https://pdftoolkit.in/guides/how-to-compress-images-in-your-browser/)
- [Resize to pixel dimensions](https://pdftoolkit.in/guides/how-to-resize-images-to-pixel-dimensions/)
- [Convert WebP to JPG](https://pdftoolkit.in/guides/how-to-convert-webp-to-jpg/)
- [Why a PDF is large](https://pdftoolkit.in/guides/why-is-my-pdf-file-so-large/)

## Local release checks

The production export has 78 sitemap entries. All 78 had a unique title, unique description, one H1, matching canonical and no robots meta noindex. Five pages are new.

| Path                       | Target tested | Downloaded JPEG |
| -------------------------- | ------------- | --------------- |
| `/resize-image-by-kb/`     | 75 KB custom  | 70,523 bytes    |
| `/resize-image-to-20kb/`   | 20 KB         | 19,108 bytes    |
| `/resize-image-to-50kb/`   | 50 KB         | 49,837 bytes    |
| `/resize-image-to-100kb/`  | 100 KB        | 99,953 bytes    |
| `/compress-image-to-50kb/` | 50 KB         | 49,837 bytes    |

The 360 px Chromium test used a generated 900 × 600 JPEG of 478,340 bytes with dimension reduction allowed. A separate regression test checked that a 320 × 24 signature image retained its dimensions at 20 KB. File sizes vary by input and browser.

The three PDF examples used generated, highly compressible gradient images with selectable text. Downloads reopened with the expected page counts. The examples illustrate the controls and cannot predict results for scanned documents.

TypeScript passed for the web app and changed packages. The production build and 144 unit tests passed. Playwright recorded 42 passes and 5 skips. ESLint recorded zero errors and one existing React Hook Form warning in `reference-workspaces.tsx`. Live ad creatives were outside the local test.

## After deployment

1. Check [the existing sitemap](https://pdftoolkit.in/sitemap.xml) for the five new paths. Verify each returns 200 and has its own canonical. Keep processing workspaces out of the sitemap.
2. Inspect the seven guides and new URLs in Search Console. Compare the indexed canonical, last crawl, robots and fetch result. Request indexing for important new or materially changed pages once the live test succeeds. Monitor the older www server error separately.
3. Check a public page with ads enabled and with consent declined. Ensure any sponsor control clearly says what it does. Confirm that choosing a file enters the isolated workspace and downloading does not open an advertiser.
4. Compare complete 28-day periods in Search Console Performance, filtered to India and Web. Group resize and compress queries separately. Record clicks, impressions, CTR and average position per page and device. Review titles where impressions are substantial and CTR trails pages at similar positions. Avoid treating a partial day as a traffic loss.

## Directory and outreach drafts

For relevant directory profiles such as AlternativeTo or SaaSHub, use the public homepage and a verified example after deployment.

> PDFToolkit is a free collection of browser-based PDF and image tools. Merge documents, resize a photo for an application or try a file size target in KB. You can compare the result with the original before saving. No registration is required.

For a relevant education or job-help editor, tailor this message to their guide before sending.

> Your application checklist covers the documents applicants need. We put together a [guide to preparing PDFs for online forms](https://pdftoolkit.in/guides/how-to-prepare-pdf-for-online-applications/) that explains why a file can be too small as well as too large. It includes a dated example and links to the official instructions. Would it help your readers in the document upload section?

No directory submissions or outreach messages were sent.
