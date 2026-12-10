import type { Metadata } from "next";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { buildBreadcrumbJsonLd } from "@pdftoolkit/seo";
import { InfoPageLayout } from "@/components/layout/info-page-layout";

export const metadata: Metadata = {
  title: "Terms of Use | PDFToolkit",
  description:
    "Terms governing free use of PDFToolkit online PDF utilities, authorized decryption, and service limitations.",
  alternates: { canonical: `${DOMAIN_CONFIG.canonicalOrigin}/terms/` },
};

export default function TermsPage() {
  const jsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Terms of Use", path: "/terms" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <InfoPageLayout
        title="Terms of Use"
        description="Rules and limitations for using PDFToolkit free online PDF tools."
        lastUpdated="December 10, 2026"
      >
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            1. Authorized Document Access
          </h2>
          <p>
            You may only process, unlock, modify, or encrypt PDF documents that
            you own or are legally authorized to handle. Unlock PDF requires
            the valid authorized password and does not perform password cracking
            or DRM circumvention.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            2. Service Limitations &amp; Signatures
          </h2>
          <p>
            PDFToolkit is provided &ldquo;as is&rdquo; without warranty.
            Editing, compressing, encrypting, or unlocking a PDF can invalidate
            existing digital signatures or document certifications. Always
            verify downloaded output files before deleting your originals.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            3. Acceptable Use
          </h2>
          <p>
            Automated scraping, denial-of-service attempts, or redistribution of
            malicious payloads through PDFToolkit domains is prohibited.
          </p>
        </section>
      </InfoPageLayout>
    </>
  );
}
