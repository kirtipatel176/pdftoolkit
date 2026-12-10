"use client";

import * as React from "react";
import Link from "next/link";
import { Lock, Monitor, Search, ShieldCheck, Sparkles, X } from "lucide-react";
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
    <section className="border-b border-[var(--color-border)] bg-[var(--color-surface)] py-10 sm:py-14">
      <div className="container-pdftoolkit">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center rounded-full border border-[var(--color-primary)]/20 bg-[var(--color-primary-light)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
            14 Verified Browser-First PDF Tools · 100% Free
          </p>

          <h1 className="mt-4 text-[30px] leading-tight font-bold tracking-tight text-[var(--color-heading)] sm:text-[48px]">
            Every PDF tool. One simple place.
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-[var(--color-body)] sm:text-base">
            Free online PDF tools to merge, compress, split, convert and
            organize your documents. No registration required.
          </p>

          {/* Universal PDF Tool Search */}
          <div className="mt-7">
            <label htmlFor="universal-tool-search" className="sr-only">
              Search free online PDF tools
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
                placeholder="Search PDF tools (e.g. merge pdf, compress to 200 kb, unlock pdf, pdf to jpg)..."
                className="h-12 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] pl-11 pr-20 text-sm text-[var(--color-heading)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-background)] hover:text-[var(--color-heading)] cursor-pointer"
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

          {/* Trust Indicators */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-[var(--color-body)]">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
              <span>100% Free &amp; No Watermarks</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Monitor className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
              <span>Browser-First Processing</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[var(--color-success)]" aria-hidden="true" />
              <span>AES-256 Encryption Support</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-success)]" aria-hidden="true" />
              <span>No Registration · No File Storage</span>
            </span>
          </div>

          {/* PDF Category Filter Pills */}
          <div
            role="group"
            aria-label="Filter PDF tools by category"
            className="mt-6 flex flex-wrap items-center justify-center gap-2"
          >
            {categoryTabs.map((tab) => {
              const active = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-button)] border px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] cursor-pointer ${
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
                Matching PDF Tools ({filteredTools.length})
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] px-2 text-xs font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>

            {targetPresetHint && (
              <div className="mt-3 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 text-xs text-[var(--color-body)]">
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
              <div className="mt-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-8 text-center">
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
