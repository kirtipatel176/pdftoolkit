import * as React from "react";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { BrandLogo } from "@/components/brand/logo";

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-12">
      <div className="container-pdftoolkit">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo />
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--color-body)]">
              {DOMAIN_CONFIG.tagline} A fast, privacy-first utility platform for
              PDF, image, compression, and application documents. Completely free
              with no registration or permanent document storage.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--color-heading)]">
              Tool Categories
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-body)]">
              <li>
                <a
                  href="#pdf-tools"
                  className="hover:text-[var(--color-primary)]"
                >
                  PDF Tools (14)
                </a>
              </li>
              <li>
                <a
                  href="#image-tools"
                  className="hover:text-[var(--color-primary)]"
                >
                  Image Tools (12)
                </a>
              </li>
              <li>
                <a
                  href="#application-tools"
                  className="hover:text-[var(--color-primary)]"
                >
                  Application Tools (6)
                </a>
              </li>
              <li>
                <a
                  href="#compression-presets"
                  className="hover:text-[var(--color-primary)]"
                >
                  Compression Presets (16)
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--color-heading)]">
              Architecture & Trust
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-body)]">
              <li>
                <a
                  href="#security"
                  className="hover:text-[var(--color-primary)]"
                >
                  Security & Privacy
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[var(--color-primary)]">
                  Frequently Asked Questions
                </a>
              </li>
              <li>
                <span className="text-[var(--color-muted)]">
                  Workspace: tools.pdftoolkit.in
                </span>
              </li>
              <li>
                <span className="text-[var(--color-muted)]">
                  Contact: {DOMAIN_CONFIG.supportEmail}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-muted)] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {DOMAIN_CONFIG.brandName} (pdftoolkit.in).
            All rights reserved.
          </p>
          <p>
            Browser-first processing · No accounts · No permanent file storage
          </p>
        </div>
      </div>
    </footer>
  );
}
