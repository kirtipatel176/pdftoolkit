import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight, LockKeyhole } from "lucide-react";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildWebPageJsonLd,
  getCompressionTargetPage,
  IMAGE_TARGET_PAGES,
  getGuideBySlug,
  getPublishedGuides,
} from "@pdftoolkit/seo";
import { getEnabledToolById } from "@pdftoolkit/tool-registry";
import { AdvertisementSlot } from "@/components/ads/advertisement-slot";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedGuides().map((guide) => ({
    slug: guide.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};
  const canonicalUrl = `${DOMAIN_CONFIG.canonicalOrigin}/guides/${guide.slug}/`;
  const image = guide.image ?? "/og-image.png";
  return {
    title: guide.title,
    description: guide.metaDescription,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: guide.title,
      description: guide.metaDescription,
      url: canonicalUrl,
      siteName: DOMAIN_CONFIG.brandName,
      type: "article",
      locale: "en_US",
      images: [
        {
          url: image,
          width: guide.image ? 1600 : 1200,
          height: guide.image ? 900 : 630,
          alt: `${guide.h1} — ${DOMAIN_CONFIG.brandName}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: guide.title,
      description: guide.metaDescription,
      images: [image],
    },
    robots: { index: true, follow: true },
  };
}

export default async function GuideArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    notFound();
  }

  const tools = guide.targetToolIds.flatMap((id) => {
    const tool = getEnabledToolById(id);
    return tool ? [tool] : [];
  });
  const presets = (guide.targetPresetSlugs ?? []).flatMap((presetSlug) => {
    const preset =
      getCompressionTargetPage(presetSlug) ??
      IMAGE_TARGET_PAGES.find(
        (p) => p.slug === presetSlug && getEnabledToolById(p.toolId),
      );
    return preset ? [preset] : [];
  });
  const otherGuides = getPublishedGuides()
    .filter(
      (item) =>
        item.slug !== guide.slug &&
        item.targetToolIds.some((id) => guide.targetToolIds.includes(id)),
    )
    .sort(
      (a, b) =>
        Number(b.targetToolIds[0] === guide.targetToolIds[0]) -
        Number(a.targetToolIds[0] === guide.targetToolIds[0]),
    )
    .slice(0, 4);

  const path = `/guides/${guide.slug}/`;
  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "PDF and Image Guides", path: "/guides/" },
      { name: guide.h1, path },
    ]),
    buildWebPageJsonLd({
      title: guide.title,
      description: guide.metaDescription,
      path,
    }),
    buildArticleJsonLd({
      title: guide.h1,
      description: guide.metaDescription,
      path,
      publishedDate: guide.publishedDate,
      modifiedDate: guide.modifiedDate,
      image: guide.image,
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

      <article className="container-pdftoolkit pt-5 sm:pt-8">
        <nav
          aria-label="Breadcrumb"
          className="text-sm text-[var(--color-muted)]"
        >
          <ol className="flex flex-wrap items-center gap-x-1.5">
            <li>
              <Link href="/" className="hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>
            <li>
              <Link href="/guides/" className="hover:underline">
                PDF and Image Guides
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>
            <li
              aria-current="page"
              className="font-medium text-[var(--color-heading)]"
            >
              {guide.h1}
            </li>
          </ol>
        </nav>

        <div className="mx-auto mt-6 max-w-3xl rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
          <header className="border-b border-[var(--color-border)] pb-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-hover)]">
              By PDFToolkit ·{" "}
              <time dateTime={guide.publishedDate}>{guide.publishedDate}</time>
            </p>
            <h1 className="mt-2 text-2xl font-bold leading-tight tracking-tight text-[var(--color-heading)] sm:text-4xl">
              {guide.h1}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[var(--color-body)]">
              {guide.intro}
            </p>
          </header>

          {guide.image && (
            <Image
              src={guide.image}
              alt=""
              width={1600}
              height={900}
              className="mt-5 h-auto w-full rounded-lg"
            />
          )}

          <div className="mt-6 space-y-6">
            {guide.sections.map((section) => (
              <section key={section.heading} className="space-y-2.5">
                <h2 className="text-xl font-semibold text-[var(--color-heading)]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-[15px] leading-relaxed text-[var(--color-body)]"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.source && (
                  <a
                    className="inline-block text-sm underline"
                    href={section.source.href}
                  >
                    {section.source.label}
                  </a>
                )}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-[var(--color-body)]">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <section className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="flex items-start gap-2 text-sm text-[var(--color-body)]">
                <LockKeyhole
                  className="mt-0.5 size-4 shrink-0 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                <span>
                  PDFToolkit&apos;s PDF and image tools run locally inside your
                  browser workspace with no user accounts, no watermarks, and no
                  permanent server storage.
                </span>
              </p>
            </section>
          </div>

          <div className="my-6">
            <AdvertisementSlot placement="TOOL_CONTENT" />
          </div>

          {(tools.length > 0 || presets.length > 0) && (
            <section className="mt-6 border-t border-[var(--color-border)] pt-6">
              <h2 className="text-lg font-semibold text-[var(--color-heading)]">
                Tools used in this guide
              </h2>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {tools.map((tool) => (
                  <Link
                    key={tool.id}
                    href={`/${tool.slug}/`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-action)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)]"
                  >
                    <span>Open {tool.name}</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                ))}
                {presets.map((preset) => (
                  <Link
                    key={preset.slug}
                    href={`/${preset.slug}/`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2 text-sm font-semibold text-[var(--color-heading)] hover:border-[var(--color-primary)]"
                  >
                    <span>{preset.h1}</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {otherGuides.length > 0 && (
            <section className="mt-8 border-t border-[var(--color-border)] pt-6">
              <h2 className="text-lg font-semibold text-[var(--color-heading)]">
                Related guides
              </h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {otherGuides.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/guides/${item.slug}/`}
                      className="block rounded-[var(--radius-button)] border border-[var(--color-border)] p-3 text-sm font-medium text-[var(--color-heading)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                    >
                      {item.h1}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </article>
    </div>
  );
}
