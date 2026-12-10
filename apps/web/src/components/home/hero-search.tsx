"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { searchTools, TOOL_REGISTRY } from "@pdftoolkit/tool-registry";
import type { ToolCategory } from "@pdftoolkit/types";
import { useHomeStore } from "@/stores/home-store";
import { ToolCard } from "@/components/tools/tool-card";

const CATEGORY_TABS: readonly {
  id: ToolCategory | "all";
  label: string;
  count: number;
}[] = [
  { id: "all", label: "All Tools", count: TOOL_REGISTRY.length },
  {
    id: "pdf",
    label: "PDF",
    count: TOOL_REGISTRY.filter((t) => t.category === "pdf").length,
  },
  {
    id: "image",
    label: "Image",
    count: TOOL_REGISTRY.filter((t) => t.category === "image").length,
  },
  {
    id: "application",
    label: "Application",
    count: TOOL_REGISTRY.filter((t) => t.category === "application").length,
  },
];

export function HeroSearch() {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const searchQuery = useHomeStore((s) => s.searchQuery);
  const selectedCategory = useHomeStore((s) => s.selectedCategory);
  const setSearchQuery = useHomeStore((s) => s.setSearchQuery);
  const setSelectedCategory = useHomeStore((s) => s.setSelectedCategory);
  const resetFilters = useHomeStore((s) => s.resetFilters);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isFiltering =
    searchQuery.trim().length > 0 || selectedCategory !== "all";
  const filteredTools = React.useMemo(
    () => searchTools(searchQuery, selectedCategory),
    [searchQuery, selectedCategory]
  );

  return (
    <section className="border-b border-[var(--color-border)] bg-[var(--color-surface)] py-12 sm:py-16">
      <div className="container-pdftoolkit">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center rounded-full border border-[var(--color-primary)]/20 bg-[var(--color-primary-light)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
            32 Core Tools · 16 Compression Presets · 100% Free
          </p>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[var(--color-heading)] sm:text-5xl">
            Every file. Made simple.
          </h1>

          <p className="mt-4 text-base leading-relaxed text-[var(--color-body)] sm:text-lg">
            Fast, privacy-first PDF, image, compression, and application tools.
            No signup, no subscriptions, and browser-first processing wherever
            possible.
          </p>

          {/* Universal Search */}
          <div className="mt-8">
            <label htmlFor="universal-tool-search" className="sr-only">
              Search 32 PDF, image, and application tools
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-4 h-5 w-5 text-[var(--color-muted)]"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                id="universal-tool-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tools (e.g. merge pdf, compress to 100kb, heic, signature)..."
                className="h-12 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] pl-11 pr-20 text-sm text-[var(--color-heading)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-background)] hover:text-[var(--color-heading)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 hidden rounded border border-[var(--color-border)] bg-[var(--color-background)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-muted)] sm:inline-block"
                >
                  /
                </kbd>
              )}
            </div>
          </div>

          {/* Category Filter Pills */}
          <div
            role="group"
            aria-label="Filter tools by category"
            className="mt-5 flex flex-wrap items-center justify-center gap-2"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-[var(--radius-button)] border px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] cursor-pointer ${
                    active
                      ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]"
                      : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-body)] hover:bg-[var(--color-background)] hover:text-[var(--color-heading)]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[var(--color-background)] text-[var(--color-muted)]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Filtered Results */}
        {isFiltering && (
          <div className="mt-10 border-t border-[var(--color-border)] pt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[var(--color-heading)]">
                Matching Tools ({filteredTools.length})
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>

            {filteredTools.length > 0 ? (
              <div className="mt-4 grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 lg:grid-cols-4">
                {filteredTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-8 text-center">
                <p className="text-sm font-medium text-[var(--color-heading)]">
                  No tools matched &ldquo;{searchQuery}&rdquo;.
                </p>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  Try searching for PDF, JPG, PNG, WebP, HEIC, compress, or
                  signature.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
