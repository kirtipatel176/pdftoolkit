"use client";

import * as React from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { getEnabledTools, searchTools } from "@pdftoolkit/tool-registry";
import type { ToolDefinition } from "@pdftoolkit/types";
import { useHomeStore, type PdfNavFilter } from "@/stores/home-store";
import { ToolCard } from "@/components/tools/tool-card";

function matchesPdfGroup(tool: ToolDefinition, group: PdfNavFilter): boolean {
  if (group === "all") return true;
  if (group === "organize") return tool.accentCategory === "pdf";
  if (group === "compress") return tool.accentCategory === "compression";
  if (group === "convert") return tool.accentCategory === "conversion";
  if (group === "security") return tool.accentCategory === "security";
  return true;
}

export function HeroSearch() {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const searchQuery = useHomeStore((s) => s.searchQuery);
  const selectedCategory = useHomeStore((s) => s.selectedCategory);
  const setSearchQuery = useHomeStore((s) => s.setSearchQuery);
  const setSelectedCategory = useHomeStore((s) => s.setSelectedCategory);
  const resetFilters = useHomeStore((s) => s.resetFilters);

  const enabledTools = React.useMemo(() => getEnabledTools(), []);

  const categoryTabs = React.useMemo(
    () =>
      [
        { id: "all" as const, label: "All PDF Tools" },
        { id: "organize" as const, label: "Organize PDF" },
        { id: "convert" as const, label: "Convert PDF" },
        { id: "compress" as const, label: "Compress PDF" },
        { id: "security" as const, label: "PDF Security" },
      ].map((tab) => ({
        ...tab,
        count: enabledTools.filter((t) => matchesPdfGroup(t, tab.id)).length,
      })),
    [enabledTools]
  );

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (
        e.key === "Escape" &&
        document.activeElement === inputRef.current
      ) {
        setSearchQuery("");
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setSearchQuery]);

  const isFiltering =
    searchQuery.trim().length > 0 || selectedCategory !== "all";

  const filteredTools = React.useMemo(() => {
    const matches = searchTools(searchQuery, "pdf");
    return matches.filter((t) => matchesPdfGroup(t, selectedCategory));
  }, [searchQuery, selectedCategory]);

  const targetPresetHint = React.useMemo(() => {
    const match = searchQuery
      .trim()
      .toLowerCase()
      .match(/\b(\d+)\s*(kb|mb)\b/);
    if (!match) return null;
    const val = Number(match[1]);
    const unit = match[2] as "kb" | "mb";
    const bytes = unit === "mb" ? val * 1_000_000 : val * 1_000;
    if (bytes < 10_000 || bytes > 20_000_000) return null;
    return { val, unit };
  }, [searchQuery]);

  return (
    <section className="bg-[var(--color-background)] pt-7 pb-5 sm:pt-12 sm:pb-8">
      <div className="container-pdftoolkit">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-[30px] leading-[36px] font-semibold tracking-normal text-[var(--color-heading)] sm:text-[42px] sm:leading-[52px]">
            Free Online{" "}
            <span className="text-[var(--color-primary)]">
              PDF Tools &amp; Converters
            </span>
          </h1>

          <p className="mt-3 text-base leading-6 text-[var(--color-body)] sm:text-lg sm:leading-7">
            Free online PDF tools to merge, compress, split, convert and
            organize your documents. No registration required.
          </p>

          {/* Clean Search Bar with Red Action Button */}
          <form
            className="mx-auto mt-6 max-w-2xl"
            onSubmit={(e) => {
              e.preventDefault();
              inputRef.current?.focus();
            }}
          >
            <label htmlFor="universal-tool-search" className="sr-only">
              Search free online PDF tools
            </label>
            <div className="relative flex items-center rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] p-1 focus-within:border-[var(--color-primary)]">
              <Search
                className="pointer-events-none ml-3 h-4 w-4 shrink-0 text-[var(--color-muted)]"
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                id="universal-tool-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for a PDF tool (e.g. merge PDF, compress, PDF to JPG)"
                className="h-11 w-full min-w-0 bg-transparent px-2 text-base sm:h-10 sm:px-3 sm:text-sm text-[var(--color-heading)] placeholder:text-[var(--color-muted)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="mr-1 inline-flex h-11 w-11 shrink-0 sm:h-8 sm:w-8 items-center justify-center rounded-[6px] text-[var(--color-muted)] hover:bg-[var(--color-background)] hover:text-[var(--color-heading)] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Search PDF tools"
                className="inline-flex h-11 w-11 shrink-0 sm:h-10 sm:w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] text-white transition-colors hover:bg-[var(--color-primary-hover)] cursor-pointer"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>

          {/* Pill Category Filter Chips */}
          <div
            role="group"
            aria-label="Filter PDF tools by category"
            className="mt-5 flex flex-wrap items-center justify-center gap-2"
          >
            {categoryTabs.map((tab) => {
              const active = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] cursor-pointer sm:text-sm ${
                    active
                      ? "border-[var(--color-secondary)] bg-[var(--color-secondary)] text-[var(--color-surface)]"
                      : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-body)] hover:bg-[var(--color-tertiary)]/50 hover:text-[var(--color-heading)]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] ${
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
          <div className="mt-8 border-t border-[var(--color-border)] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[var(--color-heading)]">
                Matching PDF Tools ({filteredTools.length})
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[40px] px-2 text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>

            {targetPresetHint && (
              <div className="mt-3 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-xs text-[var(--color-body)]">
                Looking to hit{" "}
                <strong className="text-[var(--color-heading)]">
                  {targetPresetHint.val} {targetPresetHint.unit.toUpperCase()}
                </strong>
                ?{" "}
                <Link
                  href={`/compress-pdf/?target=${targetPresetHint.val}&unit=${targetPresetHint.unit}`}
                  className="font-semibold text-[var(--color-primary)] hover:underline"
                >
                  Open Compress PDF with {targetPresetHint.val}{" "}
                  {targetPresetHint.unit.toUpperCase()} target →
                </Link>
              </div>
            )}

            {filteredTools.length > 0 ? (
              <div className="mt-4 grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {filteredTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
                <p className="text-sm font-medium text-[var(--color-heading)]">
                  No PDF tools matched &ldquo;{searchQuery}&rdquo;.
                </p>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  Try searching for merge, split, compress, pdf to jpg, unlock,
                  or protect.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
