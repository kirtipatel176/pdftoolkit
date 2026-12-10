"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Menu, Search, ShieldCheck, X } from "lucide-react";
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
      { label: "Compress to 100 KB", href: "/compress-pdf/?target=100&unit=kb" },
      { label: "Compress to 200 KB", href: "/compress-pdf/?target=200&unit=kb" },
      { label: "Compress to 500 KB", href: "/compress-pdf/?target=500&unit=kb" },
      { label: "Compress to 1 MB", href: "/compress-pdf/?target=1&unit=mb" },
    ],
  },
];

export function Header() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSearchFocus = () => {
    const searchEl = document.getElementById("universal-tool-search");
    if (searchEl) {
      searchEl.scrollIntoView({ behavior: "smooth", block: "center" });
      searchEl.focus();
    } else {
      router.push("/tools/");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="container-pdftoolkit flex h-[var(--header-height)] items-center justify-between gap-3">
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
                      prev === group.label ? null : group.label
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
            onClick={handleSearchFocus}
            aria-label="Search PDF tools"
            className="hidden lg:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-heading)] hover:bg-[var(--color-background)] hover:text-[var(--color-primary)] cursor-pointer"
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
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="max-h-[80vh] overflow-y-auto border-t border-[var(--color-border)] bg-[var(--color-surface)] lg:hidden"
        >
          <div className="container-pdftoolkit space-y-4 py-4">
            <div className="flex items-center gap-2">
              <Link
                href="/tools/"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm font-semibold text-[var(--color-heading)]"
              >
                All PDF Tools
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleSearchFocus();
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-button)] border border-[var(--color-border)] px-3 text-sm font-medium text-[var(--color-heading)]"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>Search</span>
              </button>
            </div>

            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="space-y-1.5">
                <Link
                  href={group.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]"
                >
                  {group.label}
                </Link>
                <div className="grid grid-cols-2 gap-1.5">
                  {group.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[44px] items-center rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-xs font-medium text-[var(--color-heading)]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
