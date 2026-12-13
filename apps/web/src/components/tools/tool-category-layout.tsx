"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, Search, X } from "lucide-react";
import {
  getCategoryBySlug,
  getEnabledCategories,
  getEnabledTools,
} from "@pdftoolkit/tool-registry";
import { ToolCard } from "@/components/tools/tool-card";
import { AdvertisementSlot } from "@/components/ads/advertisement-slot";

interface ToolCategoryLayoutProps {
  categorySlug: string;
}

export function ToolCategoryLayout({ categorySlug }: ToolCategoryLayoutProps) {
  const category = getCategoryBySlug(categorySlug);
  const [query, setQuery] = React.useState("");
  const [typeFilter, setTypeFilter] = React.useState<"all" | "pdf" | "image">(
    "all"
  );

  const categoryTools = React.useMemo(
    () => (category ? getEnabledTools().filter(category.filter) : []),
    [category]
  );

  const pdfCount = React.useMemo(
    () => categoryTools.filter((t) => t.category === "pdf").length,
    [categoryTools]
  );
  const imageCount = React.useMemo(
    () => categoryTools.filter((t) => t.category === "image").length,
    [categoryTools]
  );

  const filteredTools = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return categoryTools.filter((tool) => {
      if (
        category?.slug === "tools" &&
        typeFilter !== "all" &&
        tool.category !== typeFilter
      ) {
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
  }, [category?.slug, categoryTools, query, typeFilter]);

  const enabledCategories = getEnabledCategories();
  const related = enabledCategories.filter((c) =>
    category?.relatedCategories.includes(c.slug)
  );

  if (!category) return null;

  return (
    <>
      <section className="border-b border-[var(--color-border)] bg-[var(--color-surface)] py-6 sm:py-10">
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
              <li className="font-medium text-[var(--color-heading)]">
                {category.title}
              </li>
            </ol>
          </nav>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[var(--color-heading)] sm:text-4xl">
            {category.heading}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-body)] sm:text-base">
            {category.description}
          </p>

          <div className="mt-6 max-w-xl">
            <label htmlFor="category-search" className="sr-only">
              Search {category.title}
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--color-muted)]"
                aria-hidden="true"
              />
              <input
                id="category-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Filter ${category.title.toLowerCase()}...`}
                className="h-11 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] pl-10 pr-10 text-base sm:text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear filter"
                  className="absolute right-0 flex size-11 items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-heading)] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Category Quick Links */}
          <div className="mt-5 flex flex-wrap gap-2">
            {enabledCategories.map((cat) => {
              const active = cat.slug === category.slug;
              return (
                <Link
                  key={cat.slug}
                  href={cat.path}
                  className={`rounded-[var(--radius-button)] border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                      : "border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-body)] hover:text-[var(--color-heading)]"
                  }`}
                >
                  {cat.title}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {category.slug === "tools" && (
        <div className="container-pdftoolkit">
          <AdvertisementSlot placement="TOOL_TOP" className="pt-4" />
        </div>
      )}

      <section className="py-10">
        <div className="container-pdftoolkit">
          {category.slug === "tools" && imageCount > 0 && (
            <div
              role="group"
              aria-label="Filter directory by tool type"
              className="mb-6 flex flex-wrap gap-2"
            >
              {(
                [
                  { id: "all", label: `All Tools (${categoryTools.length})` },
                  { id: "pdf", label: `PDF Tools (${pdfCount})` },
                  { id: "image", label: `Image Tools (${imageCount})` },
                ] as const
              ).map((tab) => {
                const active = typeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTypeFilter(tab.id)}
                    className={`min-h-[38px] rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                      active
                        ? "border-[var(--color-secondary)] bg-[var(--color-secondary)] text-white"
                        : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-body)] hover:text-[var(--color-heading)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
          <div className="grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 lg:grid-cols-4">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </div>
      </section>

      <div className="container-pdftoolkit py-4">
        <AdvertisementSlot placement="HOME_CONTENT" />
      </div>

      {/* Related Categories */}
      <section className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-6 sm:py-10">
        <div className="container-pdftoolkit">
          <h2 className="text-xl font-bold text-[var(--color-heading)]">
            Related Categories
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {related.map((rel) => (
              <Link
                key={rel.slug}
                href={rel.path}
                className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-4 hover:border-[var(--color-primary)]/50"
              >
                <h3 className="text-sm font-semibold text-[var(--color-heading)]">
                  {rel.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--color-body)]">
                  {rel.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Category FAQ */}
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

      <div className="container-pdftoolkit py-4">
        <AdvertisementSlot placement="HOME_BOTTOM" />
      </div>
    </>
  );
}
