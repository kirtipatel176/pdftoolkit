import * as React from "react";
import Link from "next/link";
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
              Every PDF tool. One simple place. Free, browser-first online PDF
              utilities to merge, split, compress, convert, organize, and
              protect documents with zero registration or permanent file storage.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--color-heading)]">
              PDF Categories
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-body)]">
              <li>
                <Link href="/tools/" className="hover:text-[var(--color-primary)]">
                  All PDF Tools (14)
                </Link>
              </li>
              <li>
                <Link
                  href="/organize-pdf-tools/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Organize PDF
                </Link>
              </li>
              <li>
                <Link
                  href="/compress-pdf-tools/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Compress PDF
                </Link>
              </li>
              <li>
                <Link
                  href="/convert-pdf/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Convert PDF
                </Link>
              </li>
              <li>
                <Link
                  href="/pdf-security/"
                  className="hover:text-[var(--color-primary)]"
                >
                  PDF Security
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--color-heading)]">
              Company &amp; Trust
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-body)]">
              <li>
                <Link href="/about/" className="hover:text-[var(--color-primary)]">
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/security/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Security Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms/" className="hover:text-[var(--color-primary)]">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link
                  href="/cookie-policy/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/faq/" className="hover:text-[var(--color-primary)]">
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  href="/contact/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Contact Us
                </Link>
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
            Browser-first PDF processing · No accounts · No permanent file
            storage
          </p>
        </div>
      </div>
    </footer>
  );
}
