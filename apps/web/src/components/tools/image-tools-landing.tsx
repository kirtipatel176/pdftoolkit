"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, Search, X } from "lucide-react";
import { getCategoryBySlug, getToolsByCategory } from "@pdftoolkit/tool-registry";
import type { ImageToolGroup, ToolDefinition } from "@pdftoolkit/types";
import { ToolCard } from "@/components/tools/tool-card";
import { AdvertisementSlot } from "@/components/ads/advertisement-slot";

type ImageFilter = "all" | ImageToolGroup;

const GROUP_SECTIONS: readonly {
  id: ImageToolGroup;
  anchor: string;
  title: string;
  subtitle: string;
}[] = [
  {
    id: "optimize",
    anchor: "optimize-image",
    title: "Optimize Image",
    subtitle: "Compress images to KB targets and resize pixel dimensions.",
  },
  {
    id: "convert",
    anchor: "convert-image",
    title: "Convert Image",
    subtitle: "Convert cleanly between JPG, PNG, and WebP formats.",
  },
  {
    id: "edit",
    anchor: "edit-image",
    title: "Edit Image",
    subtitle: "Crop photos to custom dimensions or standard aspect ratios.",
  },
  {
    id: "advanced",
    anchor: "advanced-image-tools",
    title: "Advanced Image Tools",
    subtitle: "Specialized browser-based image utilities.",
  },
];

export function ImageToolsLandingView() {
  const category = getCategoryBySlug("image-tools");
  const allImageTools = React.useMemo(() => getToolsByCategory("image"), []);
  const [query, setQuery] = React.useState("");
  const [activeGroup, setActiveGroup] = React.useState<ImageFilter>("all");

  const availableGroups = React.useMemo(
    () =>
      GROUP_SECTIONS.filter((sec) =>
        allImageTools.some((tool) => tool.imageGroup === sec.id)
      ),
    [allImageTools]
  );

  const popularTools = React.useMemo(
    () => allImageTools.filter((t) => t.popular),
    [allImageTools]
  );

  const filteredTools = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return allImageTools.filter((tool) => {
      if (activeGroup !== "all" && tool.imageGroup !== activeGroup) {
        return false;
      }
      if (!q) return true;
      return [
        tool.name,
        tool.description,
        ...tool.keywords,
        ...tool.inputFormats,
        ...tool.outputFormats,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [allImageTools, activeGroup, query]);

  const isFiltering = query.trim().length > 0 || activeGroup !== "all";

  return (
    <>
      <div className="container-pdftoolkit pt-3">
        <AdvertisementSlot placement="TOOL_TOP" />
      </div>

      {/* Compact introduction without a large decorative hero banner */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-surface)] py-5 sm:py-7">
        <div className="container-pdftoolkit">
          <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-muted)]">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/" className="hover:text-[var(--color-heading)]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li aria-current="page" className="font-medium text-[var(--color-heading)]">
                Image Tools
              </li>
            </ol>
          </nav>

          <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--color-heading)] sm:text-3xl">
                Free Online Image Tools
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-body)] sm:text-base">
                Compress, resize, crop, edit and convert images online using free image tools.
              </p>
            </div>

            <div className="w-full max-w-md">
              <label htmlFor="image-tool-search" className="sr-only">
                Search image tools
              </label>
              <div className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--color-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="image-tool-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search image tools (e.g. compress, resize, webp)"
                  className="h-11 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] pl-9 pr-10 text-base sm:text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-0 flex size-11 items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-heading)] cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter image tools by category"
            className="mt-4 flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={activeGroup === "all"}
              onClick={() => setActiveGroup("all")}
              className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                activeGroup === "all"
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                  : "border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-body)] hover:text-[var(--color-heading)]"
              }`}
            >
              All Image Tools ({allImageTools.length})
            </button>
            {availableGroups.map((group) => {
              const count = allImageTools.filter(
                (t) => t.imageGroup === group.id
              ).length;
              const active = activeGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveGroup(group.id)}
                  className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                      : "border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-body)] hover:text-[var(--color-heading)]"
                  }`}
                >
                  {group.title} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {isFiltering ? (
        <section className="py-8">
          <div className="container-pdftoolkit">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[var(--color-heading)]">
                Matching Image Tools ({filteredTools.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActiveGroup("all");
                }}
                className="text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
              >
                Reset filter
              </button>
            </div>
            {filteredTools.length > 0 ? (
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-[var(--grid-gap)]">
                {filteredTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            ) : (
              <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
                <p className="text-sm font-medium text-[var(--color-heading)]">
                  No image tools matched &ldquo;{query}&rdquo;.
                </p>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  Try compress, resize, crop, jpg to png, png to jpg, or webp.
                </p>
              </div>
            )}
          </div>
        </section>
      ) : (
        <>
          {popularTools.length > 0 && (
            <ImageToolSection
              id="popular-image-tools"
              title="Popular Image Tools"
              subtitle="Most-used image optimization, resizing, cropping, and conversion tools."
              tools={popularTools}
            />
          )}

          {availableGroups.map((group) => {
            const tools = allImageTools.filter((t) => t.imageGroup === group.id);
            return (
              <ImageToolSection
                key={group.id}
                id={group.anchor}
                title={group.title}
                subtitle={group.subtitle}
                tools={tools}
              />
            );
          })}
        </>
      )}

      <div className="container-pdftoolkit py-4">
        <AdvertisementSlot placement="HOME_CONTENT" />
      </div>

      {/* Supporting Guides & Workflows */}
      <section className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-10">
        <div className="container-pdftoolkit">
          <h2 className="text-xl font-bold text-[var(--color-heading)]">
            Useful Image Workflows &amp; Guides
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <h3 className="text-sm font-semibold text-[var(--color-heading)]">
                Prepare Photos for Online Applications
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-[var(--color-body)]">
                Crop to exact proportions with{" "}
                <Link href="/crop-image/" className="font-semibold text-[var(--color-primary)] hover:underline">
                  Crop Image
                </Link>
                , match portal dimensions in{" "}
                <Link href="/resize-image/" className="font-semibold text-[var(--color-primary)] hover:underline">
                  Resize Image
                </Link>
                , and hit 20 KB or 50 KB limits in{" "}
                <Link href="/compress-image/" className="font-semibold text-[var(--color-primary)] hover:underline">
                  Compress Image
                </Link>
                .
              </p>
            </div>
            <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <h3 className="text-sm font-semibold text-[var(--color-heading)]">
                Optimize Web Assets for Core Web Vitals
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-[var(--color-body)]">
                Convert oversized photos to compact WebP using{" "}
                <Link href="/jpg-to-webp/" className="font-semibold text-[var(--color-primary)] hover:underline">
                  JPG to WebP
                </Link>{" "}
                and{" "}
                <Link href="/png-to-webp/" className="font-semibold text-[var(--color-primary)] hover:underline">
                  PNG to WebP
                </Link>{" "}
                to cut page payload while preserving crisp visuals and transparency.
              </p>
            </div>
            <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <h3 className="text-sm font-semibold text-[var(--color-heading)]">
                Combine Edited Images into PDF
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-[var(--color-body)]">
                Once your scans or screenshots are cropped and compressed, turn them into a clean single PDF with{" "}
                <Link href="/jpg-to-pdf/" className="font-semibold text-[var(--color-primary)] hover:underline">
                  JPG to PDF
                </Link>{" "}
                or{" "}
                <Link href="/png-to-pdf/" className="font-semibold text-[var(--color-primary)] hover:underline">
                  PNG to PDF
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {category && category.faqs.length > 0 && (
        <section className="py-10">
          <div className="container-pdftoolkit max-w-3xl">
            <h2 className="text-xl font-bold text-[var(--color-heading)]">
              Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-3">
              {category.faqs.map((item) => (
                <details
                  key={item.question}
                  className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
                >
                  <summary className="cursor-pointer text-sm font-semibold text-[var(--color-heading)]">
                    {item.question}
                  </summary>
                  <p className="mt-2 text-sm text-[var(--color-body)]">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function ImageToolSection({
  id,
  title,
  subtitle,
  tools,
}: {
  id: string;
  title: string;
  subtitle: string;
  tools: readonly ToolDefinition[];
}) {
  if (tools.length === 0) return null;
  return (
    <section id={id} className="scroll-mt-20 py-7">
      <div className="container-pdftoolkit">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-[var(--color-heading)]">
              {title}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-[var(--color-muted)]">
              {subtitle}
            </p>
          </div>
          <span className="text-xs font-medium text-[var(--color-muted)]">
            {tools.length} {tools.length === 1 ? "tool" : "tools"}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-[var(--grid-gap)]">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </div>
    </section>
  );
}
