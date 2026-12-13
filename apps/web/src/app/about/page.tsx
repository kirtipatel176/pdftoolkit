import type { Metadata } from "next";
import Link from "next/link";
import {
  buildBreadcrumbJsonLd,
  buildInfoPageMetadata,
  buildWebPageJsonLd,
} from "@pdftoolkit/seo";
import { InfoPageLayout } from "@/components/layout/info-page-layout";

const ABOUT_TITLE = "About PDFToolkit – Free Browser-First PDF Tools";
const ABOUT_DESCRIPTION =
  "Learn about PDFToolkit, our browser-first PDF processing architecture, and why we offer free PDF tools with no registration.";

export const metadata: Metadata = buildInfoPageMetadata({
  title: ABOUT_TITLE,
  description: ABOUT_DESCRIPTION,
  path: "/about",
});

export default function AboutPage() {
  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "About Us", path: "/about" },
    ]),
    buildWebPageJsonLd({
      title: ABOUT_TITLE,
      description: ABOUT_DESCRIPTION,
      path: "/about",
    }),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <InfoPageLayout
        title="About PDFToolkit"
        description="Fast, free, browser-first PDF tools built for privacy and simplicity."
      >
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            What We Do
          </h2>
          <p>
            PDFToolkit provides 14 focused online PDF utilities — including
            Merge PDF, Split PDF, Compress PDF, PDF to JPG, JPG to PDF, PNG to
            PDF, PDF to PNG, Rotate PDF, Remove PDF Pages, Extract PDF Pages,
            Organize PDF, Add Page Numbers, Unlock PDF, and Protect PDF —
            without requiring user accounts, subscriptions, or software
            installations.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            Browser-First Architecture
          </h2>
          <p>
            Every PDF tool in our production release executes directly inside
            your browser using JavaScript, Web Workers, PDF.js, pdf-lib, and
            QPDF WebAssembly. Your files are not uploaded to a remote storage
            server for processing.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            Explore All Tools
          </h2>
          <p>
            Browse the complete set of available utilities on the{" "}
            <Link
              href="/tools/"
              className="font-semibold text-[var(--color-primary)] hover:underline"
            >
              All PDF Tools
            </Link>{" "}
            page.
          </p>
        </section>
      </InfoPageLayout>
    </>
  );
}
