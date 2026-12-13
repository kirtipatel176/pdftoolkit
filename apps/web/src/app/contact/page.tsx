import type { Metadata } from "next";
import Link from "next/link";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import {
  buildBreadcrumbJsonLd,
  buildInfoPageMetadata,
  buildWebPageJsonLd,
} from "@pdftoolkit/seo";
import { InfoPageLayout } from "@/components/layout/info-page-layout";

const CONTACT_TITLE = "Contact Us | PDFToolkit";
const CONTACT_DESCRIPTION =
  "Contact PDFToolkit for technical support, accessibility feedback, or security vulnerability disclosures.";

export const metadata: Metadata = buildInfoPageMetadata({
  title: CONTACT_TITLE,
  description: CONTACT_DESCRIPTION,
  path: "/contact",
});

export default function ContactPage() {
  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Contact Us", path: "/contact" },
    ]),
    buildWebPageJsonLd({
      title: CONTACT_TITLE,
      description: CONTACT_DESCRIPTION,
      path: "/contact",
    }),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <InfoPageLayout
        title="Contact Us"
        description="Reach the PDFToolkit team for support, feedback, or security reports."
      >
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            General Support
          </h2>
          <p>
            For bug reports, browser compatibility questions, or accessibility
            feedback, email{" "}
            <a
              href={`mailto:${DOMAIN_CONFIG.supportEmail}`}
              className="font-semibold text-[var(--color-primary)] hover:underline"
            >
              {DOMAIN_CONFIG.supportEmail}
            </a>
            . Do not attach confidential or password-protected PDFs unless
            explicitly requested for reproduction.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            Security Vulnerability Reporting
          </h2>
          <p>
            To report a security issue, please email{" "}
            <a
              href={`mailto:${DOMAIN_CONFIG.securityEmail}`}
              className="font-semibold text-[var(--color-primary)] hover:underline"
            >
              {DOMAIN_CONFIG.securityEmail}
            </a>{" "}
            with reproduction steps and browser details. See our{" "}
            <Link
              href="/security/"
              className="font-semibold text-[var(--color-primary)] hover:underline"
            >
              Security Policy
            </Link>{" "}
            for disclosure guidelines.
          </p>
        </section>
      </InfoPageLayout>
    </>
  );
}
