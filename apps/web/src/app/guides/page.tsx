import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, ChevronRight } from "lucide-react";
import {
  buildBreadcrumbJsonLd,
  buildInfoPageMetadata,
  buildWebPageJsonLd,
  getPublishedGuides,
} from "@pdftoolkit/seo";
import { getEnabledToolById } from "@pdftoolkit/tool-registry";
import { AdvertisementSlot } from "@/components/ads/advertisement-slot";

const GUIDES_TITLE = "PDF Guides & Tutorials – How to Work with PDFs | PDFToolkit";
const GUIDES_DESCRIPTION =
  "Step-by-step guides on merging, splitting, compressing to KB targets, converting, rotating, organizing, and securing PDFs online.";

export const metadata: Metadata = buildInfoPageMetadata({
  title: GUIDES_TITLE,
  description: GUIDES_DESCRIPTION,
  path: "/guides",
});

export default function GuidesIndexPage() {
  const guides = getPublishedGuides();
  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "PDF Guides", path: "/guides/" },
    ]),
    buildWebPageJsonLd({
      title: GUIDES_TITLE,
      description: GUIDES_DESCRIPTION,
      path: "/guides/",
    }),
  ];

  return (
    <div className="bg-[var(--color-background)] pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="container-pdftoolkit hidden lg:block">
        <AdvertisementSlot placement="TOOL_TOP" className="pt-3" />
      </div>

      <section className="border-b border-[var(--color-border)] bg-[var(--color-surface)] py-8 sm:py-10">
        <div className="container-pdftoolkit">
          <nav
            aria-label="Breadcrumb"
            className="text-sm text-[var(--color-muted)]"
          >
            <ol className="flex items-center gap-x-1.5">
              <li>
                <Link href="/" className="hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3.5" />
              </li>
              <li
                aria-current="page"
                className="font-medium text-[var(--color-heading)]"
              >
                PDF Guides
              </li>
            </ol>
          </nav>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[var(--color-heading)] sm:text-4xl">
            PDF Guides &amp; Step-by-Step Tutorials
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-body)] sm:text-base">
            Practical walkthroughs for merging, compressing, converting,
            reordering, and protecting PDF files using PDFToolkit&apos;s
            browser-first tools.
          </p>
        </div>
      </section>

      <section className="py-8 sm:py-10">
        <div className="container-pdftoolkit">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {guides.map((guide) => {
              const primaryTool = guide.targetToolIds[0]
                ? getEnabledToolById(guide.targetToolIds[0])
                : undefined;
              return (
                <article
                  key={guide.slug}
                  className="flex flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-primary)]/50"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-primary-hover)]">
                      <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>{primaryTool ? primaryTool.name : "PDF Guide"}</span>
                    </div>
                    <h2 className="mt-2 text-base font-semibold leading-snug text-[var(--color-heading)]">
                      <Link
                        href={`/guides/${guide.slug}/`}
                        className="hover:text-[var(--color-primary)] hover:underline"
                      >
                        {guide.h1}
                      </Link>
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-body)]">
                      {guide.metaDescription}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[var(--color-border)] flex items-center justify-between gap-2 text-xs">
                    <Link
                      href={`/guides/${guide.slug}/`}
                      className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary-hover)] hover:underline"
                    >
                      <span>Read guide</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                    {primaryTool && (
                      <Link
                        href={`/${primaryTool.slug}/`}
                        className="text-[var(--color-muted)] hover:text-[var(--color-heading)] hover:underline"
                      >
                        Open {primaryTool.name}
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <div className="container-pdftoolkit py-4">
        <AdvertisementSlot placement="HOME_CONTENT" />
      </div>
    </div>
  );
}
