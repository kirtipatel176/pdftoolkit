import * as React from "react";
import Link from "next/link";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { getEnabledTools, getToolsByCategory } from "@pdftoolkit/tool-registry";
import { BrandLogo } from "@/components/brand/logo";

export function Footer() {
  const allCount = getEnabledTools().length;
  const pdfCount = getToolsByCategory("pdf").length;
  const imageTools = getToolsByCategory("image");
  const imageCount = imageTools.length;

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-6 sm:py-8 lg:py-10">
      <div className="container-pdftoolkit">
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-5 md:gap-8">
          <div className="col-span-2">
            <BrandLogo />
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--color-body)]">
              Free PDF and image tools that process files on your device.{" "}
              {allCount} verified tools available with no registration.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--color-heading)]">
              PDF Categories
            </h3>
            <ul className="mt-2 space-y-1 text-sm text-[var(--color-body)]">
              <li>
                <Link
                  prefetch={false}
                  href="/pdf-tools/"
                  className="hover:text-[var(--color-primary)]"
                >
                  All PDF Tools ({pdfCount})
                </Link>
              </li>
              <li>
                <Link
                  prefetch={false}
                  href="/organize-pdf-tools/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Organize PDF
                </Link>
              </li>
              <li>
                <Link
                  prefetch={false}
                  href="/compress-pdf-tools/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Compress PDF
                </Link>
              </li>
              <li>
                <Link
                  prefetch={false}
                  href="/convert-pdf/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Convert PDF
                </Link>
              </li>
              <li>
                <Link
                  prefetch={false}
                  href="/pdf-security/"
                  className="hover:text-[var(--color-primary)]"
                >
                  PDF Security
                </Link>
              </li>
            </ul>
          </div>

          {imageCount > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-[var(--color-heading)]">
                Image Tools
              </h3>
              <ul className="mt-2 space-y-1 text-sm text-[var(--color-body)]">
                <li>
                  <Link
                    prefetch={false}
                    href="/image-tools/"
                    className="hover:text-[var(--color-primary)]"
                  >
                    All Image Tools ({imageCount})
                  </Link>
                </li>
                {imageTools.some(
                  (t) => t.id === "exam-photo-signature-resizer",
                ) && (
                  <li>
                    <Link
                      href="/exam-photo-signature-resizer/#preset-links"
                      className="hover:text-[var(--color-primary)]"
                    >
                      Exam photos and signatures
                    </Link>
                  </li>
                )}
                {imageTools.slice(0, 5).map((tool) => (
                  <li key={tool.id}>
                    <Link
                      prefetch={false}
                      href={`/${tool.slug}/`}
                      className="hover:text-[var(--color-primary)]"
                    >
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h3 className="text-sm font-semibold text-[var(--color-heading)]">
              Company &amp; Trust
            </h3>
            <ul className="mt-2 space-y-1 text-sm text-[var(--color-body)]">
              <li>
                <Link
                  prefetch={false}
                  href="/tools/"
                  className="hover:text-[var(--color-primary)]"
                >
                  All Tools ({allCount})
                </Link>
              </li>
              <li>
                <Link
                  prefetch={false}
                  href="/guides/"
                  className="hover:text-[var(--color-primary)]"
                >
                  PDF and image guides
                </Link>
              </li>
              <li>
                <Link
                  prefetch={false}
                  href="/about/"
                  className="hover:text-[var(--color-primary)]"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  prefetch={false}
                  href="/security/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Security Policy
                </Link>
              </li>
              <li>
                <Link
                  prefetch={false}
                  href="/privacy-policy/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  prefetch={false}
                  href="/terms/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link
                  prefetch={false}
                  href="/cookie-policy/"
                  className="hover:text-[var(--color-primary)]"
                >
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link
                  prefetch={false}
                  href="/faq/"
                  className="hover:text-[var(--color-primary)]"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  prefetch={false}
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
            © {new Date().getFullYear()} {DOMAIN_CONFIG.brandName}{" "}
            (pdftoolkit.in). All rights reserved.
          </p>
          <p>No account required.</p>
        </div>
      </div>
    </footer>
  );
}
