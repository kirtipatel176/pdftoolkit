"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  Menu,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";

interface NavDropdownItem {
  label: string;
  href: string;
}

interface NavGroup {
  label: string;
  href: string;
  items: readonly NavDropdownItem[];
}

const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: "CONVERT PDF",
    href: "/convert-pdf/",
    items: [
      { label: "PDF to JPG", href: "/pdf-to-jpg/" },
      { label: "JPG to PDF", href: "/jpg-to-pdf/" },
      { label: "PNG to PDF", href: "/png-to-pdf/" },
      { label: "PDF to PNG", href: "/pdf-to-png/" },
    ],
  },
  {
    label: "ORGANIZE PDF",
    href: "/organize-pdf-tools/",
    items: [
      { label: "Merge PDF", href: "/merge-pdf/" },
      { label: "Split PDF", href: "/split-pdf/" },
      { label: "Rotate PDF", href: "/rotate-pdf/" },
      { label: "Remove PDF Pages", href: "/remove-pdf-pages/" },
      { label: "Extract PDF Pages", href: "/extract-pdf-pages/" },
      { label: "Organize PDF", href: "/organize-pdf/" },
      { label: "Add Page Numbers", href: "/add-page-numbers/" },
    ],
  },
  {
    label: "PDF SECURITY",
    href: "/pdf-security/",
    items: [
      { label: "Unlock PDF", href: "/unlock-pdf/" },
      { label: "Protect PDF", href: "/protect-pdf/" },
    ],
  },
  {
    label: "ALL PDF TOOLS",
    href: "/tools/",
    items: [
      { label: "All 14 PDF Tools", href: "/tools/" },
      {
        label: "Compress to 100 KB",
        href: "/compress-pdf/?target=100&unit=kb",
      },
      {
        label: "Compress to 200 KB",
        href: "/compress-pdf/?target=200&unit=kb",
      },
      {
        label: "Compress to 500 KB",
        href: "/compress-pdf/?target=500&unit=kb",
      },
      { label: "Compress to 1 MB", href: "/compress-pdf/?target=1&unit=mb" },
    ],
  },
];

const POPULAR_TOOLS = [
  { label: "Merge PDF", href: "/merge-pdf/" },
  { label: "Split PDF", href: "/split-pdf/" },
  { label: "Compress PDF", href: "/compress-pdf/" },
];

export function Header() {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null);
  const [dialogMode, setDialogMode] = React.useState<"menu" | "search" | null>(
    null,
  );
  const [query, setQuery] = React.useState("");
  const [searchTools, setSearchTools] = React.useState<
    typeof import("@pdftoolkit/tool-registry").searchTools | null
  >(null);
  const [searchUnavailable, setSearchUnavailable] = React.useState(false);
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const menuCloseRef = React.useRef<HTMLButtonElement>(null);
  const matches = query.trim() && searchTools ? searchTools(query, "pdf") : [];
  const searchResults = query.trim()
    ? matches.map((tool) => ({ label: tool.name, href: `/${tool.slug}/` }))
    : POPULAR_TOOLS;

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  React.useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  function openDialog(mode: "menu" | "search") {
    setDialogMode(mode);
    setQuery("");
    if (mode === "search" && !searchTools) {
      setSearchUnavailable(false);
      void import("@pdftoolkit/tool-registry").then(
        (registry) => setSearchTools(() => registry.searchTools),
        () => setSearchUnavailable(true),
      );
    }
    dialogRef.current?.showModal();
    requestAnimationFrame(() => {
      if (!dialogRef.current?.open) return;
      (mode === "search" ? searchRef.current : menuCloseRef.current)?.focus();
    });
  }

  const closeDialog = () => dialogRef.current?.close();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="container-pdftoolkit flex h-14 items-center lg:h-[var(--header-height)] justify-between gap-3">
        <BrandLogo />

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 xl:gap-2"
          onMouseLeave={() => setOpenDropdown(null)}
        >
          <Link
            href="/merge-pdf/"
            className="shrink-0 whitespace-nowrap rounded-[var(--radius-sm)] px-2 py-2 text-[11px] xl:text-xs font-semibold tracking-wide text-[var(--color-heading)] transition-colors hover:text-[var(--color-primary)]"
          >
            MERGE PDF
          </Link>
          <Link
            href="/split-pdf/"
            className="shrink-0 whitespace-nowrap rounded-[var(--radius-sm)] px-2 py-2 text-[11px] xl:text-xs font-semibold tracking-wide text-[var(--color-heading)] transition-colors hover:text-[var(--color-primary)]"
          >
            SPLIT PDF
          </Link>
          <Link
            href="/compress-pdf/"
            className="shrink-0 whitespace-nowrap rounded-[var(--radius-sm)] px-2 py-2 text-[11px] xl:text-xs font-semibold tracking-wide text-[var(--color-heading)] transition-colors hover:text-[var(--color-primary)]"
          >
            COMPRESS PDF
          </Link>

          {NAV_GROUPS.map((group) => {
            const isOpen = openDropdown === group.label;
            return (
              <div
                key={group.label}
                className="relative shrink-0"
                onMouseEnter={() => setOpenDropdown(group.label)}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  onClick={() =>
                    setOpenDropdown((prev) =>
                      prev === group.label ? null : group.label,
                    )
                  }
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-[var(--radius-sm)] px-2 py-2 text-[11px] xl:text-xs font-semibold tracking-wide text-[var(--color-heading)] transition-colors hover:text-[var(--color-primary)] cursor-pointer"
                >
                  <span>{group.label}</span>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                {isOpen && (
                  <div className="absolute left-0 top-full z-50 mt-1 w-52 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-sm">
                    <Link
                      href={group.href}
                      onClick={() => setOpenDropdown(null)}
                      className="block rounded-[4px] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)] hover:bg-[var(--color-primary-light)]"
                    >
                      View {group.label}
                    </Link>
                    <div className="my-1 border-t border-[var(--color-border)]" />
                    {group.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="block rounded-[4px] px-3 py-2 text-sm text-[var(--color-heading)] hover:bg-[var(--color-background)] hover:text-[var(--color-primary)]"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => openDialog("search")}
            aria-label="Search PDF tools"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-heading)] hover:bg-[var(--color-background)] hover:text-[var(--color-primary)] cursor-pointer"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="hidden xl:inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1 text-xs font-medium text-[var(--color-body)]">
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-[var(--color-success)]"
              aria-hidden="true"
            />
            <span>100% Free · No Login</span>
          </div>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] text-[var(--color-heading)] hover:bg-[var(--color-background)] lg:hidden"
            aria-haspopup="dialog"
            aria-controls="tool-navigation-dialog"
            aria-label="Open menu"
            onClick={() => openDialog("menu")}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        id="tool-navigation-dialog"
        onClose={() => setDialogMode(null)}
        aria-labelledby="tool-navigation-title"
        className="pdf-navigation-dialog fixed inset-x-0 top-0 m-0 w-full max-w-none overflow-y-auto overscroll-contain border-b border-[var(--color-border)] bg-white text-[var(--color-heading)] backdrop:bg-black/30 sm:inset-x-auto sm:right-5 sm:top-3 sm:w-[440px] sm:rounded-[12px] sm:border"
      >
        {dialogMode && (
          <div className="px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div className="sticky top-0 flex min-h-14 items-center justify-between gap-3 bg-white">
              <h2 id="tool-navigation-title" className="text-lg font-semibold">
                {dialogMode === "search" ? "Search PDF tools" : "PDF tools"}
              </h2>
              <button
                ref={menuCloseRef}
                type="button"
                onClick={closeDialog}
                aria-label={
                  dialogMode === "search" ? "Close search" : "Close menu"
                }
                className="inline-flex size-11 items-center justify-center rounded-lg hover:bg-[var(--color-background)]"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            {dialogMode === "search" ? (
              <>
                <form
                  role="search"
                  onSubmit={(event) => event.preventDefault()}
                >
                  <label htmlFor="header-tool-search" className="sr-only">
                    Find a PDF tool
                  </label>
                  <div className="flex items-center rounded-lg border border-[var(--color-input-border)] px-3 focus-within:border-[var(--color-action)]">
                    <Search
                      className="size-4 shrink-0 text-[var(--color-muted)]"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchRef}
                      id="header-tool-search"
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search by tool name"
                      className="min-h-12 min-w-0 flex-1 px-2 text-base focus:outline-none"
                    />
                  </div>
                </form>
                <p className="sr-only" role="status">
                  {query.trim()
                    ? `${searchResults.length} tools found`
                    : "Popular tools"}
                </p>
                {query.trim() && !searchTools ? (
                  <p role="status" className="py-4 text-sm">
                    {searchUnavailable ? (
                      <Link href="/tools/" onClick={closeDialog}>
                        Browse all PDF tools
                      </Link>
                    ) : (
                      "Loading tools…"
                    )}
                  </p>
                ) : searchResults.length ? (
                  <ul className="mt-2 divide-y divide-[var(--color-border)]">
                    {searchResults.map((item) => (
                      <ToolNavigationItem
                        key={item.href}
                        item={item}
                        onClick={closeDialog}
                      />
                    ))}
                  </ul>
                ) : (
                  <p className="py-4 text-sm">
                    No tools found. Try a name such as “merge” or “compress”.
                  </p>
                )}
              </>
            ) : (
              <nav aria-label="Mobile navigation" className="space-y-3">
                {[
                  { label: "Popular tools", href: "", items: POPULAR_TOOLS },
                  ...NAV_GROUPS,
                ].map((group) => (
                  <div key={group.label}>
                    <h3 className="border-b border-[var(--color-border)] pb-1.5 text-xs font-semibold capitalize text-[var(--color-muted)]">
                      {group.label.toLowerCase()}
                    </h3>
                    <ul className="grid grid-cols-2 gap-x-3">
                      {group.items.map((item) => (
                        <ToolNavigationItem
                          key={item.href}
                          item={item}
                          onClick={closeDialog}
                        />
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>
            )}
          </div>
        )}
      </dialog>
    </header>
  );
}

function ToolNavigationItem({
  item,
  onClick,
}: {
  item: NavDropdownItem;
  onClick: () => void;
}) {
  return (
    <li>
      <Link
        href={item.href}
        onClick={onClick}
        className="flex min-h-11 items-center justify-between gap-1.5 py-1 text-sm font-medium hover:text-[var(--color-action)]"
      >
        {item.label}
        <ChevronRight
          className="size-3.5 shrink-0 text-[var(--color-muted)]"
          aria-hidden="true"
        />
      </Link>
    </li>
  );
}
