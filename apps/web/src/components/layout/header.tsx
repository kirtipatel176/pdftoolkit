"use client";

import * as React from "react";
import { Menu, X, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";
import { useHomeStore } from "@/stores/home-store";

const NAV_LINKS = [
  { label: "All Tools", href: "/tools", category: "all" as const },
  { label: "PDF Tools", href: "/pdf-tools", category: "pdf" as const },
  { label: "Image Tools", href: "/image-tools", category: "image" as const },
  { label: "Compression", href: "/compression-tools", category: "all" as const },
  { label: "Application", href: "/application-tools", category: "application" as const },
  { label: "Security", href: "/pdf-security", category: null },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const setSelectedCategory = useHomeStore((s) => s.setSelectedCategory);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur-xs">
      <div className="container-pdftoolkit flex h-[var(--header-height)] items-center justify-between gap-4">
        <BrandLogo />

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => {
                if (link.category) {
                  setSelectedCategory(link.category);
                }
              }}
              className="rounded-[var(--radius-button)] px-3 py-2 text-sm font-medium text-[var(--color-body)] transition-colors hover:bg-[var(--color-background)] hover:text-[var(--color-heading)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1 text-xs font-medium text-[var(--color-body)]">
            <ShieldCheck
              className="h-3.5 w-3.5 text-[var(--color-success)]"
              aria-hidden="true"
            />
            <span>100% Free · No Login</span>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] border border-[var(--color-border)] text-[var(--color-heading)] hover:bg-[var(--color-background)] lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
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
          className="border-t border-[var(--color-border)] bg-[var(--color-surface)] lg:hidden"
        >
          <div className="container-pdftoolkit flex flex-col gap-1 py-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  if (link.category) {
                    setSelectedCategory(link.category);
                  }
                  setMobileMenuOpen(false);
                }}
                className="rounded-[var(--radius-button)] px-3 py-2.5 text-sm font-medium text-[var(--color-body)] hover:bg-[var(--color-background)] hover:text-[var(--color-heading)]"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
