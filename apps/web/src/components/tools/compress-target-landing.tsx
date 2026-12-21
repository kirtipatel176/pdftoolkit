import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  LockKeyhole,
  Minimize2,
  Minus,
  Plus,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { getToolById } from "@pdftoolkit/tool-registry";
import {
  COMPRESSION_TARGET_PAGES,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildWebPageJsonLd,
  getCompressionTargetPage,
  getGuideBySlug,
} from "@pdftoolkit/seo";
import { AdvertisementSlot } from "@/components/ads/advertisement-slot";
import { UploadLimits } from "./workspace-launch-button";

export function getCompressTargetMetadata(slug: string): Metadata {
  const spec = getCompressionTargetPage(slug);
  if (!spec) return {};
  const canonicalUrl = `${DOMAIN_CONFIG.canonicalOrigin}/${spec.slug}/`;
  return {
    title: spec.seoTitle,
    description: spec.metaDescription,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: spec.seoTitle,
      description: spec.metaDescription,
      url: canonicalUrl,
      siteName: DOMAIN_CONFIG.brandName,
      type: "website",
      locale: "en_US",
      images: [
        {
          url: "/og/compress-pdf.png",
          width: 1200,
          height: 630,
          alt: `${spec.h1} — ${DOMAIN_CONFIG.brandName}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: spec.seoTitle,
      description: spec.metaDescription,
      images: ["/og/compress-pdf.png"],
    },
    robots: { index: true, follow: true },
  };
}

export function CompressTargetLandingPage({ slug }: { slug: string }) {
  const spec = getCompressionTargetPage(slug);
  const compressTool = getToolById("compress-pdf");
  if (!spec || !compressTool) return null;

  const workspaceHref = `/workspace/compress-pdf/?target=${spec.targetValue}&unit=${spec.unit}`;
  const relatedGuide = getGuideBySlug(spec.relatedGuideSlug);
  const relatedPresets = spec.relatedPresetSlugs.flatMap((s) => {
    const item = getCompressionTargetPage(s);
    return item ? [item] : [];
  });

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Compress PDF", path: "/compress-pdf/" },
      { name: spec.h1, path: `/${spec.slug}/` },
    ]),
    buildWebPageJsonLd({
      title: spec.seoTitle,
      description: spec.metaDescription,
      path: `/${spec.slug}/`,
    }),
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: `${spec.h1} — ${DOMAIN_CONFIG.brandName}`,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript and WebAssembly",
      isAccessibleForFree: true,
      inLanguage: "en",
      url: `${DOMAIN_CONFIG.canonicalOrigin}/${spec.slug}/`,
      description: spec.metaDescription,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    ...(spec.faqs.length > 0 ? [buildFaqJsonLd(spec.faqs)] : []),
  ];

  return (
    <div className="pdf-tool-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="container-pdftoolkit hidden lg:block">
        <AdvertisementSlot placement="TOOL_TOP" className="pt-3" />
      </div>

      <div className="container-pdftoolkit">
        <nav
          aria-label="Breadcrumb"
          className="pt-3 text-sm text-[var(--color-muted)]"
        >
          <ol className="flex flex-wrap items-center gap-x-1.5">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-8 items-center hover:underline"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>
            <li>
              <Link
                href="/compress-pdf/"
                className="inline-flex min-h-8 items-center hover:underline"
              >
                Compress PDF
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>
            <li
              aria-current="page"
              className="font-medium text-[var(--color-heading)]"
            >
              {spec.h1}
            </li>
          </ol>
        </nav>

        <section
          className="mx-auto max-w-[780px] pb-5 pt-4 text-center sm:pb-7 sm:pt-6"
          aria-labelledby="target-tool-title"
        >
          <h1
            id="target-tool-title"
            className="text-[28px] leading-tight font-bold tracking-tight sm:text-[40px]"
          >
            {spec.h1}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-[15px] leading-relaxed sm:text-base">
            {spec.summary}
          </p>

          <div className="mt-5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-5 sm:px-8 sm:py-7">
            <span className="mx-auto flex size-12 items-center justify-center rounded-[10px] bg-[var(--color-primary-light)] text-[var(--color-primary-hover)]">
              <Minimize2 className="size-6" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-semibold text-[var(--color-heading)]">
              Target Size Pre-Selected: {spec.label}
            </p>
            <div className="mt-3.5">
              <a
                href={workspaceHref}
                className="inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[10px] bg-[var(--color-action)] px-6 text-base font-semibold text-white hover:bg-[var(--color-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-action)] sm:w-auto sm:min-w-[232px]"
              >
                <Upload className="size-[18px] shrink-0" aria-hidden="true" />
                <span>Select PDF files</span>
              </a>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--color-body)]">
              <span className="font-semibold">Supported: PDF</span> ·{" "}
              <UploadLimits toolId={compressTool.id} />
              <span className="mt-0.5 block">
                Target sizes are best-effort goals; if {spec.label} cannot be reached cleanly, you receive the closest valid compressed PDF.
              </span>
            </p>
          </div>

          <p className="mt-3 inline-flex items-center justify-center gap-2 text-xs font-medium text-[var(--color-body)] sm:text-sm">
            <LockKeyhole
              className="size-4 shrink-0 text-[var(--color-success)]"
              aria-hidden="true"
            />
            100% Free · Browser-Local QPDF Compression · No Watermark
          </p>
        </section>
      </div>

      <div className="container-pdftoolkit">
        <AdvertisementSlot placement="TOOL_CONTENT" className="my-3" />
      </div>

      <section className="pdf-tool-section" aria-labelledby="target-best-for">
        <h2 id="target-best-for">Best uses for {spec.label} PDF compression</h2>
        <ul className="mt-3.5 grid gap-3 sm:grid-cols-1">
          {spec.bestFor.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-[15px]">
              <Check
                className="mt-0.5 size-[18px] shrink-0 text-[var(--color-success)]"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {spec.example && (
        <section className="pdf-tool-section space-y-3" aria-labelledby="target-example">
          <h2 id="target-example">A {spec.label} test in the browser</h2>
          <p>
            Our sample PDF had {spec.example.input}. It went from {spec.example.result}.
            We downloaded and reopened the result to check the page count.
          </p>
          <Image
            src={`/pdf-example-${spec.targetValue}kb.png`}
            alt={`Compression result from ${spec.example.result}, below the ${spec.label} target`}
            width={574}
            height={231}
            unoptimized
            className="h-auto max-w-full"
          />
          <p>
            This generated sample used selectable text and uncompressed colour gradients.
            Photos and scans usually contain more detail and may shrink much less.
          </p>
          <p>{spec.example.ifOver}</p>
        </section>
      )}

      <section className="pdf-tool-section" aria-labelledby="target-tips">
        <h2 id="target-tips">Tips for hitting {spec.label}</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] marker:text-[var(--color-muted)]">
          {spec.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      <section className="pdf-tool-section" aria-labelledby="target-quality">
        <h2 id="target-quality">File quality, output metrics, and privacy</h2>
        <div className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-[var(--color-body)]">
          <p>{spec.qualityExpectation}</p>
          <p>
            After processing, the result screen displays your original file size, requested {spec.label} target, actual compressed size, and compression percentage—plus an immediate notice if the target could not be met and a Change Settings action to adjust options.
          </p>
          <p className="flex items-start gap-2">
            <ShieldCheck
              className="mt-0.5 size-5 shrink-0 text-[var(--color-success)]"
              aria-hidden="true"
            />
            <span>
              All QPDF WebAssembly compression runs locally on your device inside an ad-free isolated workspace with zero server storage.
            </span>
          </p>
        </div>
      </section>

      <section className="pdf-tool-section" aria-labelledby="target-other-sizes">
        <h2 id="target-other-sizes">Other PDF target sizes &amp; tools</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {relatedPresets.map((preset) => (
            <Link
              key={preset.slug}
              href={`/${preset.slug}/`}
              className="inline-flex min-h-10 items-center gap-1 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-1.5 text-sm font-medium text-[var(--color-heading)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              <span>Compress to {preset.label}</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          ))}
          <Link
            href="/compress-pdf/"
            className="inline-flex min-h-10 items-center gap-1 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-1.5 text-sm font-medium text-[var(--color-heading)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            <span>All Compress PDF options</span>
          </Link>
          <Link
            href="/split-pdf/"
            className="inline-flex min-h-10 items-center gap-1 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-1.5 text-sm font-medium text-[var(--color-heading)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            <span>Split PDF</span>
          </Link>
          <Link
            href="/remove-pdf-pages/"
            className="inline-flex min-h-10 items-center gap-1 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-1.5 text-sm font-medium text-[var(--color-heading)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            <span>Delete PDF Pages</span>
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--color-muted)]">
          <span>All targets:</span>
          {COMPRESSION_TARGET_PAGES.map((p) => (
            <Link
              key={p.slug}
              href={`/${p.slug}/`}
              className="hover:text-[var(--color-primary)] hover:underline"
            >
              {p.label}
            </Link>
          ))}
        </div>

        {relatedGuide && (
          <p className="mt-4">
            <Link
              href={`/guides/${relatedGuide.slug}/`}
              className="inline-flex items-center gap-2 text-[15px] font-medium text-[var(--color-primary-hover)] hover:underline"
            >
              <BookOpen className="size-4 shrink-0" aria-hidden="true" />
              <span>Read guide: {relatedGuide.h1}</span>
            </Link>
          </p>
        )}
      </section>

      {spec.faqs.length > 0 && (
        <section className="pdf-tool-section pb-9" aria-labelledby="target-faq">
          <h2 id="target-faq">Frequently asked questions</h2>
          <div className="mt-3 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
            {spec.faqs.map(({ question, answer }) => (
              <details key={question} className="group">
                <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 py-2.5 text-[15px] font-semibold text-[var(--color-heading)] [&::-webkit-details-marker]:hidden">
                  {question}
                  <Plus
                    className="size-4 shrink-0 group-open:hidden"
                    aria-hidden="true"
                  />
                  <Minus
                    className="hidden size-4 shrink-0 group-open:block"
                    aria-hidden="true"
                  />
                </summary>
                <p className="pb-3.5 pr-5 text-[15px] leading-relaxed">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
