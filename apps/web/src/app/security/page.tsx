import type { Metadata } from "next";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import {
  buildBreadcrumbJsonLd,
  buildInfoPageMetadata,
  buildWebPageJsonLd,
} from "@pdftoolkit/seo";
import { InfoPageLayout } from "@/components/layout/info-page-layout";

const SECURITY_TITLE = "Security Policy & Vulnerability Reporting | PDFToolkit";
const SECURITY_DESCRIPTION =
  "PDFToolkit security controls, file validation limits, AES-256 PDF encryption, and vulnerability disclosure guidelines.";

export const metadata: Metadata = buildInfoPageMetadata({
  title: SECURITY_TITLE,
  description: SECURITY_DESCRIPTION,
  path: "/security",
});

export default function SecurityPolicyPage() {
  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Security Policy", path: "/security" },
    ]),
    buildWebPageJsonLd({
      title: SECURITY_TITLE,
      description: SECURITY_DESCRIPTION,
      path: "/security",
    }),
  ];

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
            200 pages per PDF on desktop), and output checks. PDFToolkit rejects
            program launch actions and executable attachments. It removes
            scripts, other attachments and certain interactive features from a
            working copy on your device. Keep the original for signatures and
            Content Credentials.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            2. Encryption Standards &amp; Honest Scope
          </h2>
          <p>
            Protect PDF applies AES-256 Revision 6 encryption via QPDF
            WebAssembly. Certificate encryption and DRM are unsupported. Editing
            XFA forms can change their behavior. Client-side checks cannot
            guarantee detection of every malicious payload or hardware-level
            memory erasure in JavaScript.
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
