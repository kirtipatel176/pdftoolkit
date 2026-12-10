import type { Metadata } from "next";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { buildBreadcrumbJsonLd } from "@pdftoolkit/seo";
import { InfoPageLayout } from "@/components/layout/info-page-layout";

export const metadata: Metadata = {
  title: "Security Policy & Vulnerability Reporting | PDFToolkit",
  description:
    "PDFToolkit security controls, file validation limits, AES-256 PDF encryption, and vulnerability disclosure guidelines.",
  alternates: { canonical: `${DOMAIN_CONFIG.canonicalOrigin}/security/` },
};

export default function SecurityPolicyPage() {
  const jsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Security Policy", path: "/security" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <InfoPageLayout
        title="Security Policy"
        description="How PDFToolkit validates documents, isolates processing, and handles vulnerability reports."
        lastUpdated="December 10, 2026"
      >
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            1. Document Validation &amp; Resource Controls
          </h2>
          <p>
            Every input file undergoes binary signature checks, PDF structural
            validation, device-aware file size and page caps (up to 20 MB and
            200 pages per PDF on desktop), active-content inspection (disabling
            PDF JavaScript execution and remote fetches), and dual output
            verification before download is enabled.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            2. Encryption Standards &amp; Honest Scope
          </h2>
          <p>
            Protect PDF applies AES-256 Revision 6 encryption via QPDF
            WebAssembly. Unsupported DRM, certificate encryption, and XFA forms
            are rejected. Client-side checks cannot guarantee detection of every
            malicious payload or hardware-level memory erasure in JavaScript.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            3. Vulnerability Reporting
          </h2>
          <p>
            Please report suspected vulnerabilities privately to{" "}
            <a
              href={`mailto:${DOMAIN_CONFIG.securityEmail}`}
              className="font-semibold text-[var(--color-primary)] hover:underline"
            >
              {DOMAIN_CONFIG.securityEmail}
            </a>{" "}
            with steps to reproduce. Do not test automated denial-of-service or
            include confidential third-party PDFs in your report.
          </p>
        </section>
      </InfoPageLayout>
    </>
  );
}
