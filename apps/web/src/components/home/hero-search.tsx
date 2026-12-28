"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import {
  getCompressionPresetsByType,
  getEnabledTools,
  searchTools,
} from "@pdftoolkit/tool-registry";
import type { ToolDefinition } from "@pdftoolkit/types";
import { useHomeStore, type PdfNavFilter } from "@/stores/home-store";
import { ToolCard } from "@/components/tools/tool-card";
import { ToolIcon } from "@/components/tools/tool-icon";

const ROTATING_PLACEHOLDERS = [
  "Merge multiple PDFs into one document...",
  "Compress PDF under 200 KB...",
  "Convert PDF pages to high-res JPG...",
  "Resize or crop image in browser...",
  "Unlock or protect PDF with AES-256...",
] as const;

const QUICK_LINKS = [
  { label: "Compress PDF to 100 KB", href: "/compress-pdf-to-100kb/" },
  { label: "Merge PDFs", href: "/merge-pdf/" },
  { label: "Resize photo to 50 KB", href: "/resize-image-to-50kb/" },
  { label: "Resize signature to 20 KB", href: "/resize-signature-to-20kb/" },
] as const;

function matchesHomeGroup(tool: ToolDefinition, group: PdfNavFilter): boolean {
  if (group === "all") return true;
  if (group === "image") return tool.category === "image";
  if (tool.category !== "pdf") return false;
  if (group === "organize") return tool.accentCategory === "pdf";
  if (group === "compress") return tool.accentCategory === "compression";
  if (group === "convert") return tool.accentCategory === "conversion";
  if (group === "security") return tool.accentCategory === "security";
  return true;
}

export function HeroSearch({ heading }: { heading: string }) {
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const searchBoxRef = React.useRef<HTMLDivElement>(null);
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const [placeholderIndex, setPlaceholderIndex] = React.useState(0);

  const searchQuery = useHomeStore((s) => s.searchQuery);
  const selectedCategory = useHomeStore((s) => s.selectedCategory);
  const setSearchQuery = useHomeStore((s) => s.setSearchQuery);
  const setSelectedCategory = useHomeStore((s) => s.setSelectedCategory);
  const resetFilters = useHomeStore((s) => s.resetFilters);

  const enabledTools = React.useMemo(() => getEnabledTools(), []);
  const hasImageTools = React.useMemo(
    () => enabledTools.some((t) => t.category === "image"),
    [enabledTools],
  );

  React.useEffect(() => {
    if (searchQuery.trim().length > 0 || isDropdownOpen) return;
    const timer = window.setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % ROTATING_PLACEHOLDERS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [isDropdownOpen, searchQuery]);

  React.useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const categoryTabs = React.useMemo(
    () =>
      [
        { id: "all" as const, label: "All Tools" },
        { id: "organize" as const, label: "Organize PDF" },
        { id: "convert" as const, label: "Convert PDF" },
        { id: "compress" as const, label: "Compress PDF" },
        { id: "security" as const, label: "PDF Security" },
        ...(hasImageTools
          ? [{ id: "image" as const, label: "Image Tools" }]
          : []),
      ].map((tab) => ({
        ...tab,
        count: enabledTools.filter((t) => matchesHomeGroup(t, tab.id)).length,
      })),
    [enabledTools, hasImageTools],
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
        if (searchQuery.trim().length > 0) {
          setIsDropdownOpen(true);
        }
      } else if (
        e.key === "Escape" &&
        document.activeElement === inputRef.current
      ) {
        setIsDropdownOpen(false);
        setActiveIndex(-1);
        inputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchQuery]);

  const isFiltering =
    searchQuery.trim().length > 0 || selectedCategory !== "all";

  const targetPresetHint = React.useMemo(() => {
    const match = searchQuery
      .trim()
      .toLowerCase()
      .match(/(?:^|[^\d.,])(\d+(?:\.\d+)?)\s*(kb|mb)\b/);
    if (!match) return null;
    const val = Number(match[1]);
    const unit = match[2] as "kb" | "mb";
    const bytes = unit === "mb" ? val * 1_000_000 : val * 1_000;
    if (bytes < 10_000 || bytes > 20_000_000) return null;
    const wantsImage = /\b(image|photo|jpg|jpeg|png|webp)\b/i.test(searchQuery);
    const wantsPdf = /\bpdf\b/i.test(searchQuery);
    const preset = getCompressionPresetsByType("pdf").find(
      (p) => p.targetSizeBytes === bytes && p.status === "available",
    );
    const pdfHref = preset
      ? "/" + preset.slug + "/"
      : "/compress-pdf/?target=" + val + "&unit=" + unit;
    return { val, unit, wantsImage, wantsPdf, pdfHref };
  }, [searchQuery]);

  const pdfTarget =
    targetPresetHint?.wantsPdf && !targetPresetHint.wantsImage
      ? targetPresetHint
      : null;

  const filteredTools = React.useMemo(() => {
    if (pdfTarget) {
      return enabledTools.filter(
        (t) => t.id === "compress-pdf" && matchesHomeGroup(t, selectedCategory),
      );
    }
    const matches = searchTools(searchQuery, "all");
    return matches.filter((t) => matchesHomeGroup(t, selectedCategory));
  }, [enabledTools, searchQuery, selectedCategory, pdfTarget]);

  const dropdownTools = React.useMemo(() => {
    if (searchQuery.trim().length === 0) return [];
    return filteredTools.slice(0, 6);
  }, [filteredTools, searchQuery]);

  return (
    <section className="bg-[var(--color-background)] pt-7 pb-5 sm:pt-12 sm:pb-8">
      <div className="container-pdftoolkit">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-[30px] leading-[36px] font-semibold tracking-normal text-[var(--color-heading)] sm:text-[42px] sm:leading-[52px]">
            Free Online{" "}
            <span className="text-[var(--color-primary)]">
              {heading.replace(/^Free Online /, "")}
            </span>
          </h1>

          <p className="mt-3 text-base leading-6 text-[var(--color-body)] sm:text-lg sm:leading-7">
            Merge documents, shrink a PDF for an upload or resize a photo for a
            form. Your files stay on your device. No sign-up required.
          </p>

          <div ref={searchBoxRef} className="relative mx-auto mt-6 max-w-2xl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (pdfTarget && dropdownTools.length === 1) {
                  window.location.assign(pdfTarget.pdfHref);
                  return;
                }
                const highlightedTool =
                  activeIndex >= 0 ? dropdownTools[activeIndex] : undefined;
                if (highlightedTool) {
                  setIsDropdownOpen(false);
                  router.push(`/${highlightedTool.slug}/`);
                  return;
                }
                const singleMatch =
                  searchQuery.trim() && dropdownTools.length === 1
                    ? dropdownTools[0]
                    : undefined;
                if (singleMatch) {
                  setIsDropdownOpen(false);
                  router.push(`/${singleMatch.slug}/`);
                  return;
                }
                setIsDropdownOpen(true);
                inputRef.current?.focus();
              }}
            >
              <label htmlFor="universal-tool-search" className="sr-only">
                Search free online PDF and image tools
              </label>
              <div className="relative flex items-center rounded-2xl border border-[var(--color-input-border)] bg-[var(--color-surface)] p-1.5 shadow-[0_8px_30px_rgb(15,23,42,0.06)] transition-all duration-200 focus-within:border-[var(--color-primary)] focus-within:shadow-[0_12px_36px_rgb(229,9,9,0.12)] focus-within:ring-4 focus-within:ring-[var(--color-primary)]/10">
                <Search
                  className="pointer-events-none ml-3 h-4 w-4 shrink-0 text-[var(--color-muted)]"
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  id="universal-tool-search"
                  type="search"
                  role="combobox"
                  aria-expanded={isDropdownOpen}
                  aria-controls="hero-search-suggestions"
                  aria-autocomplete="list"
                  value={searchQuery}
                  onFocus={() => {
                    if (searchQuery.trim().length > 0) {
                      setIsDropdownOpen(true);
                    }
                  }}
                  onChange={(e) => {
                    const nextValue = e.target.value;
                    setSearchQuery(nextValue);
                    setIsDropdownOpen(nextValue.trim().length > 0);
                    setActiveIndex(-1);
                  }}
                  onKeyDown={(e) => {
                    if (
                      !isDropdownOpen &&
                      searchQuery.trim().length > 0 &&
                      (e.key === "ArrowDown" || e.key === "ArrowUp")
                    ) {
                      setIsDropdownOpen(true);
                      return;
                    }
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setActiveIndex((prev) =>
                        dropdownTools.length === 0
                          ? -1
                          : (prev + 1) % dropdownTools.length,
                      );
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setActiveIndex((prev) =>
                        dropdownTools.length === 0
                          ? -1
                          : (prev - 1 + dropdownTools.length) %
                            dropdownTools.length,
                      );
                    }
                  }}
                  placeholder={ROTATING_PLACEHOLDERS[placeholderIndex]}
                  className="h-11 w-full min-w-0 bg-transparent px-3 text-base sm:h-10 sm:text-sm text-[var(--color-heading)] placeholder:text-[var(--color-muted)] focus:outline-none"
                />

                {!searchQuery && (
                  <kbd
                    aria-hidden="true"
                    className="mr-2 hidden h-6 min-w-[24px] items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-background)] px-1.5 text-[11px] font-semibold text-[var(--color-muted)] sm:inline-flex"
                  >
                    /
                  </kbd>
                )}

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setActiveIndex(-1);
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="mr-1.5 inline-flex h-10 w-10 shrink-0 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-[var(--color-muted)] transition-colors hover:bg-[var(--color-background)] hover:text-[var(--color-heading)] cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="submit"
                  aria-label="Search tools"
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[var(--color-primary-hover)] active:scale-[0.98] cursor-pointer sm:h-10"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Search</span>
                </button>
              </div>
            </form>

            {isDropdownOpen && searchQuery.trim().length > 0 && (
              <div
                id="hero-search-suggestions"
                role="listbox"
                aria-label="Tool suggestions"
                className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] text-left shadow-[0_20px_50px_rgb(15,23,42,0.14)]"
              >
                <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-background)]/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  <span>Instant Results ({filteredTools.length})</span>
                  <span className="hidden sm:inline font-normal normal-case">
                    Use ↑ ↓ to navigate, Enter to open
                  </span>
                </div>

                {dropdownTools.length > 0 ? (
                  <ul className="max-h-80 divide-y divide-[var(--color-border)]/60 overflow-y-auto p-1.5">
                    {dropdownTools.map((tool, index) => {
                      const isHighlighted = index === activeIndex;
                      return (
                        <li
                          key={tool.id}
                          role="option"
                          aria-selected={isHighlighted}
                        >
                          <Link
                            prefetch={false}
                            href={pdfTarget?.pdfHref ?? `/${tool.slug}/`}
                            onClick={() => setIsDropdownOpen(false)}
                            onMouseEnter={() => setActiveIndex(index)}
                            className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                              isHighlighted
                                ? "bg-[var(--color-primary)]/8 text-[var(--color-heading)]"
                                : "hover:bg-[var(--color-background)]"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                                <ToolIcon
                                  name={tool.icon}
                                  className="h-4 w-4"
                                />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[var(--color-heading)]">
                                  {pdfTarget
                                    ? `Compress PDF to ${pdfTarget.val} ${pdfTarget.unit.toUpperCase()}`
                                    : tool.name}
                                </p>
                                <p className="truncate text-xs text-[var(--color-muted)]">
                                  {tool.description}
                                </p>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-background)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--color-muted)]">
                                {tool.category}
                              </span>
                              <ArrowRight
                                className={`h-3.5 w-3.5 transition-transform ${
                                  isHighlighted
                                    ? "translate-x-0.5 text-[var(--color-primary)]"
                                    : "text-[var(--color-muted)]"
                                }`}
                                aria-hidden="true"
                              />
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="px-4 py-6 text-center text-xs text-[var(--color-muted)]">
                    No tools matched &ldquo;{searchQuery}&rdquo;. Try{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("merge pdf");
                        inputRef.current?.focus();
                      }}
                      className="font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                    >
                      Merge PDF
                    </button>{" "}
                    or{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("compress");
                        inputRef.current?.focus();
                      }}
                      className="font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
                    >
                      Compress
                    </button>
                    .
                  </div>
                )}
              </div>
            )}

            <nav
              aria-label="Quick tools"
              className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-center"
            >
              {QUICK_LINKS.map((item) => (
                <Link
                  prefetch={false}
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs font-medium text-[var(--color-body)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary-hover)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div
            role="group"
            aria-label="Filter tools by category"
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

        {isFiltering && (
          <div className="mt-8 border-t border-[var(--color-border)] pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[var(--color-heading)]">
                Matching Tools ({filteredTools.length})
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
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-xs text-[var(--color-body)]">
                <span>
                  Looking to hit{" "}
                  <strong className="text-[var(--color-heading)]">
                    {targetPresetHint.val} {targetPresetHint.unit.toUpperCase()}
                  </strong>
                  ?
                </span>
                {(!targetPresetHint.wantsImage ||
                  targetPresetHint.wantsPdf) && (
                  <a
                    href={targetPresetHint.pdfHref}
                    className="font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    Open Compress PDF with {targetPresetHint.val}{" "}
                    {targetPresetHint.unit.toUpperCase()} target →
                  </a>
                )}
                {hasImageTools &&
                  (!targetPresetHint.wantsPdf ||
                    targetPresetHint.wantsImage) && (
                    <Link
                      href={`/compress-image/?target=${targetPresetHint.val}&unit=${targetPresetHint.unit}`}
                      className="font-semibold text-[var(--color-primary)] hover:underline"
                    >
                      Open Compress Image with {targetPresetHint.val}{" "}
                      {targetPresetHint.unit.toUpperCase()} target →
                    </Link>
                  )}
              </div>
            )}

            {pdfTarget ? null : filteredTools.length > 0 ? (
              <div className="mt-4 grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {filteredTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
                <p className="text-sm font-medium text-[var(--color-heading)]">
                  No tools matched &ldquo;{searchQuery}&rdquo;.
                </p>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  Try searching for merge, split, compress, resize, crop, jpg to
                  png, or webp.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
