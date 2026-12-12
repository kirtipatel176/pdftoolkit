import * as React from "react";
import Link from "next/link";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { BrandLogo } from "@/components/brand/logo";

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-6 sm:py-8 lg:py-10">
      <div className="container-pdftoolkit">
        <div className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4 md:gap-8">
          <div className="col-span-2">
            <BrandLogo />
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--color-body)]">
              Free PDF tools that process files on your device.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--color-heading)]">
              PDF Categories
            </h3>
            <ul className="mt-2 space-y-1 text-sm text-[var(--color-body)]">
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
            <ul className="mt-2 space-y-1 text-sm text-[var(--color-body)]">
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

        <div className="mt-5 flex lg:mt-8 flex-col items-start justify-between gap-3 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-muted)] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {DOMAIN_CONFIG.brandName} (pdftoolkit.in).
            All rights reserved.
          </p>
          <p>
            No account required.
          </p>
        </div>
      </div>
    </footer>
  );
}
